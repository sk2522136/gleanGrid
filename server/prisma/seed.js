import 'dotenv/config';
import bcrypt from 'bcrypt';
import prisma from '../src/utils/prisma.js';

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@gleangrid.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const existing = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existing) {
    console.log('Admin account already exists:', adminEmail);
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log('Seeded Admin account:', admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });