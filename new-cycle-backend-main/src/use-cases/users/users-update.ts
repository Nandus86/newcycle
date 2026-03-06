import type { UsersRepository } from "@/repositories/users-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { compare, hash } from "bcryptjs";
import { WrongPasswordError } from "../errors/wrong-password-error.ts";
import { UsersAlreadyExistsError } from "../errors/users-already-exists-error.ts";

interface UpdateUseCaseProps {
  id: string;
  name?: string;
  email?: string;
  password?: string;
  oldPassword?: string;
}

export class UpdateUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    id,
    name,
    email,
    password,
    oldPassword,
  }: UpdateUseCaseProps) {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new ResourceNotFoundError();
    }

    if (email && user.email !== email) {
      const userWithSameEmail = await this.usersRepository.findByEmail(email);
      if (userWithSameEmail) {
        throw new UsersAlreadyExistsError();
      }
    }

    let passwordHash: string | undefined;
    if (password) {
      if (!oldPassword) {
        throw new WrongPasswordError();
      }

      const passwordMatch = await compare(oldPassword, user.passwordHash);

      if (!passwordMatch) {
        throw new WrongPasswordError();
      }

      passwordHash = await hash(password, 10);
    }

    const patch: {
      name?: string;
      email?: string;
      passwordHash?: string;
    } = {
      name: name || user.name,
      email: email || user.email,
      passwordHash: passwordHash || user.passwordHash,
    };

    const updatedUser = await this.usersRepository.update(id, patch);

    return updatedUser;
  }
}
