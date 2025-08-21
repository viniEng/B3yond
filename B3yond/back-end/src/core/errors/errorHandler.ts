import { Request, Response, NextFunction } from 'express';
import { AppError } from './AppError';
import { logger } from '../logger';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError) {
    logger.error({ err }, 'AppError');
    res.status(err.status).json({ message: err.message });
    return;
  }

  logger.error({ err }, 'Unexpected error');
  res.status(500).json({ message: 'Internal Server Error' });
}
