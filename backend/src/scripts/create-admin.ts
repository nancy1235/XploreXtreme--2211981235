import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

async function main() {
  const prisma = new PrismaClient();
  const email = process.env.INIT_ADMIN_EMAIL || 'admin@adventure.com';
  const password = process.env.INIT_ADMIN_PASSWORD || 'admin123';
  const name = process.env.INIT_ADMIN_NAME || 'Admin User';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin already exists: ${existing.email} (role: ${existing.role})`);
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hash, name, role: 'ADMIN' }
  });
  console.log('Admin created:', { email: user.email, id: user.id });
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => process.exit(0));
