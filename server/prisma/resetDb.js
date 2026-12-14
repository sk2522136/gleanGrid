import 'dotenv/config';
import bcrypt from 'bcrypt';
import prisma from '../src/utils/prisma.js';

async function main() {
  // Wipe all tables and reset auto-increment IDs to 1
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      notes,
      notifications,
      order_items,
      orders,
      pickup_slots,
      inventory_movements,
      listings,
      verification_documents,
      vendor_profiles,
      users
    RESTART IDENTITY CASCADE;
  `);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@gleangrid.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log('Database wiped and re-seeded with Admin:', adminEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });