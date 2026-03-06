import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient();

async function main() {
  // Configurações padrão para admin
  const adminEmail = process.env.ADMIN_EMAIL || "admin@exemplo.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  console.log("🌱 Iniciando seed do banco de dados...");

  // Verificar se o usuário admin já existe
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`👤 Usuário administrador já existe: ${adminEmail}`);
    return;
  }

  // Criar hash da senha
  const passwordHash = await hash(adminPassword, 10);

  // Criar usuário administrador
  const adminUser = await prisma.user.create({
    data: {
      name: "Administrador",
      email: adminEmail,
      passwordHash,
    },
  });

  console.log(`✅ Usuário administrador criado com sucesso!`);
  console.log(`📧 Email: ${adminUser.email}`);
  console.log(`🆔 ID: ${adminUser.id}`);

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log(
      `⚠️  Usando credenciais padrão. Configure ADMIN_EMAIL e ADMIN_PASSWORD no .env para personalizar.`,
    );
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Erro durante a execução da seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
