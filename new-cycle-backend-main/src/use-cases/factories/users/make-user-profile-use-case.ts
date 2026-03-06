import { PrismaUsersRepository } from "@/repositories/prisma/prisma-users-repository.ts";
import { ProfileUseCase } from "@/use-cases/users/users-profile.ts";

export function makeProfileUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const profileUseCase = new ProfileUseCase(usersRepository);

  return profileUseCase;
}
