import { InMemoryUsersRepository } from "@/repositories/in-memory/in-memory-users-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthenticateUseCase } from "./users-authenticate.ts";
import { hash } from "bcryptjs";
import { InvalidCredentialsError } from "../errors/invalid-credentials-error.ts";

describe("Authenticate Use Case", () => {
  let usersRepository: InMemoryUsersRepository;
  let sut: AuthenticateUseCase;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    sut = new AuthenticateUseCase(usersRepository);
  });

  it("should be able to authenticate a user", async () => {
    await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const user = await sut.execute({
      email: "john.doe@example.com",
      password: "123456",
    });

    expect(user.id).toEqual(expect.any(String));
  });

  it("should not be able to authenticate with wrong email", async () => {
    await expect(
      sut.execute({
        email: "john.doe@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  it("should not be able to authenticate with wrong password", async () => {
    await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    await expect(
      sut.execute({
        email: "john.doe@example.com",
        password: "123123",
      }),
    ).rejects.toThrow(InvalidCredentialsError);
  });
});
