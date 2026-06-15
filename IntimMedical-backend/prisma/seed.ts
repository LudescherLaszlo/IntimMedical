// Seeds (or updates) the admin user used to log into /admin on the website.
//
// Username and password come from environment variables so that the real
// credentials never need to be committed to source control:
//
//   ADMIN_USERNAME (default: "admin")
//   ADMIN_PASSWORD (default: "changeme123" - PLEASE CHANGE THIS)
//
// Run with: npm run prisma:seed

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "changeme123";

  if (password === "changeme123") {
    console.warn(
      'WARNING: Using the default admin password "changeme123". ' +
        "Set ADMIN_PASSWORD in your .env file before running this in production."
    );
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const admin = await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  console.log(`Admin user "${admin.username}" is ready.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
