import { describe, it, expect, beforeEach } from "vitest";
import { ContactsCsvExportUseCase } from "./contacts-export-csv-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";

let contactsRepository: InMemoryContactsRepository;
let sut: ContactsCsvExportUseCase;

describe("Contacts CSV Export Use Case", () => {
  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactsCsvExportUseCase(contactsRepository);
  });

  it("should be able to export contacts as CSV", async () => {
    // Criar alguns contatos de teste
    await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 123",
    });

    await contactsRepository.create({
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 456",
    });

    await contactsRepository.create({
      name: "Pedro Oliveira",
      phone: "(11) 77777-7777",
      email: null,
      address: null,
    });

    const result = await sut.execute();

    expect(result.csvContent).toContain(
      "Nome,Telefone,Email,Endereço,Data de Criação",
    );
    expect(result.csvContent).toContain('"João Silva"');
    expect(result.csvContent).toContain('"Maria Santos"');
    expect(result.csvContent).toContain('"Pedro Oliveira"');
    expect(result.csvContent).toContain("(11) 99999-9999");
    expect(result.csvContent).toContain("(11) 88888-8888");
    expect(result.csvContent).toContain("(11) 77777-7777");
    expect(result.filename).toMatch(
      /^contatos_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.csv$/,
    );
  });

  it("should handle empty contacts list", async () => {
    const result = await sut.execute();

    expect(result.csvContent).toBe(
      "Nome,Telefone,Email,Endereço,Data de Criação",
    );
    expect(result.filename).toMatch(
      /^contatos_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.csv$/,
    );
  });

  it("should escape quotes in contact names and emails", async () => {
    await contactsRepository.create({
      name: 'João "JJ" Silva',
      phone: "(11) 99999-9999",
      email: 'joao"test"@example.com',
      address: "Rua Teste, 789",
    });

    const result = await sut.execute();

    expect(result.csvContent).toContain('"João ""JJ"" Silva"');
    expect(result.csvContent).toContain('"joao""test""@example.com"');
  });
});
