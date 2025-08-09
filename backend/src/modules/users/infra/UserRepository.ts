import { UserRepository } from '../domain/UserRepository';
import { User } from '../domain/User';
import { UserModel } from './UserModel';

export class SequelizeUserRepository implements UserRepository {
  async findAll(): Promise<User[]> {
    const records = await UserModel.findAll();
    return records.map((r) => r.toJSON() as User);
  }
}
