import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/response.js';

function sanitizeUser(user) {
  const { senha, ...rest } = user;
  return rest;
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      tipoUsuario: user.tipoUsuario,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function register(data) {
  const existing = await prisma.usuario.findFirst({
    where: {
      OR: [{ email: data.email }, { cpf: data.cpf }],
    },
  });

  if (existing) {
    throw new AppError('CPF ou e-mail já cadastrado', 409);
  }

  const hashedPassword = await bcrypt.hash(data.senha, 10);

  const user = await prisma.usuario.create({
    data: {
      ...data,
      senha: hashedPassword,
    },
  });

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function login(email, senha) {
  const user = await prisma.usuario.findUnique({ where: { email } });

  if (!user) {
    throw new AppError('Credenciais inválidas', 401);
  }

  if (user.status !== 'ATIVO') {
    throw new AppError('Usuário inativo. Não é possível realizar login', 403);
  }

  const passwordMatch = await bcrypt.compare(senha, user.senha);

  if (!passwordMatch) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function getProfile(userId) {
  const user = await prisma.usuario.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return sanitizeUser(user);
}

export async function changePassword(userId, senhaAtual, novaSenha) {
  const user = await prisma.usuario.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  const passwordMatch = await bcrypt.compare(senhaAtual, user.senha);

  if (!passwordMatch) {
    throw new AppError('Senha atual incorreta', 400);
  }

  const hashedPassword = await bcrypt.hash(novaSenha, 10);

  await prisma.usuario.update({
    where: { id: userId },
    data: {
      senha: hashedPassword,
      resetToken: null,
      resetTokenExpiraEm: null,
    },
  });
}

export async function requestPasswordReset(email) {
  const user = await prisma.usuario.findUnique({ where: { email } });

  const mensagemPadrao =
    'Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha.';

  if (!user || user.status !== 'ATIVO') {
    return { message: mensagemPadrao };
  }

  const token = crypto.randomUUID();
  const expiraEm = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.usuario.update({
    where: { id: user.id },
    data: {
      resetToken: token,
      resetTokenExpiraEm: expiraEm,
    },
  });

  const linkRedefinicao = `${env.frontendUrl}/redefinir-senha?token=${token}`;

  return {
    message: mensagemPadrao,
    ...(env.nodeEnv === 'development' && { linkRedefinicao }),
  };
}

export async function resetPassword(token, novaSenha) {
  const user = await prisma.usuario.findFirst({
    where: {
      resetToken: token,
      resetTokenExpiraEm: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError('Token inválido ou expirado', 400);
  }

  if (user.status !== 'ATIVO') {
    throw new AppError('Usuário inativo. Não é possível redefinir a senha', 403);
  }

  const hashedPassword = await bcrypt.hash(novaSenha, 10);

  await prisma.usuario.update({
    where: { id: user.id },
    data: {
      senha: hashedPassword,
      resetToken: null,
      resetTokenExpiraEm: null,
    },
  });
}
