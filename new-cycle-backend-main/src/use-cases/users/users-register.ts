import { type UsersRepository } from "@/repositories/users-repository.ts";
import { hash } from "bcryptjs";
import { UsersAlreadyExistsError } from "../errors/users-already-exists-error.ts";

interface RegisterUseCaseProps {
  name: string;
  email: string;
  password: string;
}

export class RegisterUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({ name, email, password }: RegisterUseCaseProps) {
    const userWithSameEmail = await this.usersRepository.findByEmail(email);

    if (userWithSameEmail) {
      throw new UsersAlreadyExistsError();
    }

    const passwordHash = await hash(password, 10);

    const user = await this.usersRepository.create({
      name,
      email,
      passwordHash,
    });

    return user;
  }
}
