import { PrismaUsersRepository } from "@/repositories/prisma/prisma-users-repository.ts";
import { UpdateUseCase } from "@/use-cases/users/users-update.ts";

export function makeUpdateUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const updateUseCase = new UpdateUseCase(usersRepository);

  return updateUseCase;
}
