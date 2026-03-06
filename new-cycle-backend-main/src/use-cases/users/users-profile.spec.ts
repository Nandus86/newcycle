import { describe, it, expect, beforeEach } from "vitest";
import { ProfileUseCase } from "./users-profile.ts";
import { InMemoryUsersRepository } from "@/repositories/in-memory/in-memory-users-repository.ts";
import { hash } from "bcryptjs";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Profile Use Case", () => {
  let usersRepository: InMemoryUsersRepository;
  let sut: ProfileUseCase;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    sut = new ProfileUseCase(usersRepository);
  });

  it("should be able to get user profile", async () => {
    await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const user = await sut.execute(usersRepository.users[0].id);

    expect(user.id).toEqual(expect.any(String));
  });

  it("should not be able to get user profile with wrong id", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toThrow(
      ResourceNotFoundError,
    );
  });
});
