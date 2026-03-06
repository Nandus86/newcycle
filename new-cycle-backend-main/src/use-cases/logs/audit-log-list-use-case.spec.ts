import { beforeEach, describe, expect, it } from "vitest";
import { AuditLogListUseCase } from "./audit-log-list-use-case.ts";
import { InMemoryAuditLogsRepository } from "@/repositories/in-memory/in-memory-audit-logs-repository.ts";
import { AUDIT_ACTIONS } from "@/repositories/audit-logs-repository.ts";

let auditLogsRepository: InMemoryAuditLogsRepository;
let sut: AuditLogListUseCase;

describe("Audit Log List Use Case", () => {
  beforeEach(() => {
    auditLogsRepository = new InMemoryAuditLogsRepository();
    sut = new AuditLogListUseCase(auditLogsRepository);
  });

  it("should list audit logs with pagination", async () => {
    await auditLogsRepository.create({
      resourceType: "product",
      resourceId: "product-1",
      action: "CREATE",
      user: { connect: { id: "user-1" } },
      createdAt: new Date("2024-01-01T00:00:00Z"),
    });

    await auditLogsRepository.create({
      resourceType: "product",
      resourceId: "product-2",
      action: "UPDATE",
      user: { connect: { id: "user-2" } },
      createdAt: new Date("2024-01-02T00:00:00Z"),
    });

    const { logs, total } = await sut.execute({
      resourceType: "product",
      take: 1,
      skip: 0,
    });

    expect(total).toBe(2);
    expect(logs).toHaveLength(1);
    expect(logs[0].resourceId).toBe("product-2");
  });

  it("should filter audit logs by action and user", async () => {
    await auditLogsRepository.create({
      resourceType: "quote",
      resourceId: "quote-1",
      action: "UPDATE",
      user: { connect: { id: "user-1" } },
    });

    await auditLogsRepository.create({
      resourceType: "quote",
      resourceId: "quote-2",
      action: "DELETE",
      user: { connect: { id: "user-2" } },
    });

    const { logs, total } = await sut.execute({
      action: AUDIT_ACTIONS[1],
      userId: "user-1",
    });

    expect(total).toBe(1);
    expect(logs[0]).toMatchObject({
      action: "UPDATE",
      userId: "user-1",
      resourceId: "quote-1",
    });
  });
});
