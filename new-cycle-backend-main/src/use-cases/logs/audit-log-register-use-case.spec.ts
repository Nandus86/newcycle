import { beforeEach, describe, expect, it } from "vitest";
import { AuditLogRegisterUseCase } from "./audit-log-register-use-case.ts";
import { InMemoryAuditLogsRepository } from "@/repositories/in-memory/in-memory-audit-logs-repository.ts";
import { AUDIT_ACTIONS } from "@/repositories/audit-logs-repository.ts";

let auditLogsRepository: InMemoryAuditLogsRepository;
let sut: AuditLogRegisterUseCase;

describe("Audit Log Register Use Case", () => {
  beforeEach(() => {
    auditLogsRepository = new InMemoryAuditLogsRepository();
    sut = new AuditLogRegisterUseCase(auditLogsRepository);
  });

  it("should create a new audit log entry", async () => {
    const log = await sut.execute({
      userId: "user-1",
      resourceType: "product",
      resourceId: "product-1",
      action: AUDIT_ACTIONS[1],
    });

    expect(log.id).toEqual(expect.any(String));
    expect(auditLogsRepository.logs).toHaveLength(1);
    expect(auditLogsRepository.logs[0]).toMatchObject({
      userId: "user-1",
      resourceType: "product",
      resourceId: "product-1",
      action: "UPDATE",
    });
  });
});
