import { Router } from 'express';
import { usersRouter } from './modules/users';
import { authRouter } from './modules/auth/auth.routes'; 

const router = Router();

router.use('/users', usersRouter);
router.use('/auth', authRouter);
export default router;
