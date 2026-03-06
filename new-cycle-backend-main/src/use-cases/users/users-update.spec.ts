import { describe, it, expect, beforeEach } from "vitest";
import { UpdateUseCase } from "./users-update.ts";
import { InMemoryUsersRepository } from "@/repositories/in-memory/in-memory-users-repository.ts";
import { hash } from "bcryptjs";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { UsersAlreadyExistsError } from "../errors/users-already-exists-error.ts";
import { WrongPasswordError } from "../errors/wrong-password-error.ts";

describe("Update Use Case", () => {
  let usersRepository: InMemoryUsersRepository;
  let sut: UpdateUseCase;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    sut = new UpdateUseCase(usersRepository);
  });

  it("should be able to update user", async () => {
    const user = await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const updatedUser = await sut.execute({
      id: user.id,
      name: "John Doe 2",
      email: "john.doe2@example.com",
    });

    expect(updatedUser.name).toEqual("John Doe 2");
    expect(updatedUser.email).toEqual("john.doe2@example.com");
  });

  it("should not be able to update user with existing email", async () => {
    const firstUser = await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const secondUser = await usersRepository.create({
      name: "John Doe 2",
      email: "john.doe2@example.com",
      passwordHash: await hash("123456", 10),
    });

    await expect(
      sut.execute({
        id: firstUser.id,
        name: "John Doe 2",
        email: secondUser.email,
      }),
    ).rejects.toThrow(UsersAlreadyExistsError);
  });

  it("should not be able to update user with wrong id", async () => {
    await expect(
      sut.execute({
        id: "non-existing-id",
        name: "John Doe 2",
        email: "john.doe2@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(ResourceNotFoundError);
  });

  it("should be able to update user password", async () => {
    const user = await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const updatedUser = await sut.execute({
      id: user.id,
      name: "John Doe 2",
      email: "john.doe2@example.com",
      password: "1234567",
      oldPassword: "123456",
    });

    expect(updatedUser.passwordHash).not.toEqual(user.passwordHash);
  });

  it("should not be able to update user with wrong password", async () => {
    const user = await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    await expect(
      sut.execute({
        id: user.id,
        name: "John Doe 2",
        email: "john.doe2@example.com",
        password: "12345688",
        oldPassword: "1234567",
      }),
    ).rejects.toThrow(WrongPasswordError);
  });
});
