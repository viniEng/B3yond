import { Request, Response } from 'express';
import { SequelizeUserRepository } from '../infra/UserRepository';
import { GetUsers } from '../app/GetUsers';

export async function getUsersController(req: Request, res: Response) {
  const repo = new SequelizeUserRepository();
  const service = new GetUsers(repo);
  const users = await service.execute();
  res.json(users);
}
