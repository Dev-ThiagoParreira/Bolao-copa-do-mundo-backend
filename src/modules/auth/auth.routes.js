import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as authController from './auth.controller.js';
import { loginSchema, registerSchema, alterarSenhaSchema, esqueciSenhaSchema, redefinirSenhaSchema } from './auth.schema.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/esqueci-senha', validate(esqueciSenhaSchema), authController.esqueciSenha);
router.post('/redefinir-senha', validate(redefinirSenhaSchema), authController.redefinirSenha);
router.get('/me', authenticate, authController.me);
router.patch('/alterar-senha', authenticate, validate(alterarSenhaSchema), authController.alterarSenha);

export default router;
