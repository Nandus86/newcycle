import type { UsersRepository } from "@/repositories/users-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ProfileUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute(userId: string) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new ResourceNotFoundError();
    }

    return user;
  }
}
