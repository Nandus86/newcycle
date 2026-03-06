import { InMemoryUsersRepository } from "@/repositories/in-memory/in-memory-users-repository.ts";
import { describe, it, expect, beforeEach } from "vitest";
import { RegisterUseCase } from "./users-register.ts";
import { compare } from "bcryptjs";
import { UsersAlreadyExistsError } from "../errors/users-already-exists-error.ts";

describe("Register Use Case", () => {
  let usersRepository: InMemoryUsersRepository;
  let sut: RegisterUseCase;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    sut = new RegisterUseCase(usersRepository);
  });

  it("should be able to register a new user", async () => {
    const user = await sut.execute({
      name: "John Doe",
      email: "john.doe@example.com",
      password: "123456",
    });

    expect(user.id).toEqual(expect.any(String));
  });

  it("should hash user password upon registration", async () => {
    await sut.execute({
      name: "John Doe",
      email: "john.doe@example.com",
      password: "123456",
    });

    const doesPasswordMatches = await compare(
      "123456",
      usersRepository.users[0].passwordHash,
    );

    expect(doesPasswordMatches).toBe(true);
  });

  it("should not be able to register with same email twice", async () => {
    await sut.execute({
      name: "John Doe",
      email: "john.doe@example.com",
      password: "123456",
    });

    await expect(
      sut.execute({
        name: "John Doe",
        email: "john.doe@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(UsersAlreadyExistsError);
  });
});
