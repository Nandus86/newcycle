import { type ContactsRepository } from "@/repositories/contacts-repository.ts";

interface ContactsCsvExportUseCaseResponse {
  csvContent: string;
  filename: string;
}

export class ContactsCsvExportUseCase {
  constructor(private contactsRepository: ContactsRepository) {}

  async execute(): Promise<ContactsCsvExportUseCaseResponse> {
    const contacts = await this.contactsRepository.findMany();

    const headers = [
      "Nome",
      "Telefone",
      "Email",
      "Endereço",
      "Data de Criação",
    ];

    const csvRows: string[] = [];

    csvRows.push(headers.join(","));

    for (const contact of contacts) {
      const row = [
        `"${contact.name.replace(/"/g, '""')}"`,
        contact.phone,
        contact.email ? `"${contact.email.replace(/"/g, '""')}"` : "",
        contact.address || "",
        contact.createdAt.toISOString(),
      ];
      csvRows.push(row.join(","));
    }

    const csvContent = csvRows.join("\n");
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    const filename = `contatos_${timestamp}.csv`;

    return {
      csvContent,
      filename,
    };
  }
}
