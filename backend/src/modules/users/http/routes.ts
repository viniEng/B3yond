import { Router } from 'express';
import { getUsersController } from './controller';

export const router = Router();

router.get('/', getUsersController);
