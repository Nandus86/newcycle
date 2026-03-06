import { Prisma, type User } from "@prisma/client";
import { type UsersRepository } from "@/repositories/users-repository.ts";

export class InMemoryUsersRepository implements UsersRepository {
  public users: User[] = [];

  async create(data: Prisma.UserCreateInput) {
    const user = {
      id: "user-1",
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);

    return user;
  }

  async update(id: string, data: Prisma.UserUpdateInput) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new Error("User not found");
    }

    const user = {
      id: "user-1",
      name: data.name as string,
      email: data.email as string,
      passwordHash: data.passwordHash as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users[userIndex] = user;

    return this.users[userIndex];
  }

  async findByEmail(email: string) {
    const user = this.users.find((user) => user.email === email);

    if (!user) {
      return null;
    }

    return user;
  }

  async findById(id: string) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      return null;
    }

    return user;
  }

  async delete(id: string) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new Error("User not found");
    }

    this.users.splice(userIndex, 1);
  }
}
