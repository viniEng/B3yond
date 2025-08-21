import { UserRepository } from '../domain/UserRepository';

export class GetUsers {
  constructor(private repo: UserRepository) {}

  async execute() {
    return this.repo.findAll();
  }
}
