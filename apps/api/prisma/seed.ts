import { CurrencyCode, PrismaClient, SystemRolePreset } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function seedOrganization(): Promise<void> {
  const existing = await prisma.organization.findFirst();
  if (existing) {
    return;
  }

  await prisma.organization.create({
    data: {
      name: 'ExpoTrims Industries Ltd. | ExpoTrims House',
      tagline: 'A House of Quality Accessories Solution',
      headOfficeAddress:
        'House No. 482 (1st Floor), Road No. 03, Sector No. 12, Uttara, Dhaka-1230, Bangladesh.',
      factoryAddress: '42/1 South Rajashan, Savar, Dhaka-1340, Bangladesh.',
      phone: '+880 963 8811955 | Mobile: +880 1811-242733, +880 1911-317783',
      email: 'expotrims@hotmail.com',
      website: 'https://expobd.net',
      orderPrefix: 'ORD',
      piPrefix: 'PI',
      billPrefix: 'EXP',
      defaultCurrency: CurrencyCode.USD,
    },
  });
}

async function seedUser(params: {
  email: string;
  password: string;
  fullName: string;
  department: string;
  designation: string;
  rolePreset: SystemRolePreset;
}): Promise<void> {
  const passwordHash = await argon2.hash(params.password, {
    type: argon2.argon2id,
  });

  await prisma.user.upsert({
    where: { email: params.email },
    update: {},
    create: {
      email: params.email,
      passwordHash,
      fullName: params.fullName,
      department: params.department,
      designation: params.designation,
      rolePreset: params.rolePreset,
      isActive: true,
      isBlocked: false,
    },
  });
}

async function main(): Promise<void> {
  await seedOrganization();

  await seedUser({
    email: 'admin@expobd.net',
    password: process.env['SEED_ADMIN_PASSWORD'] ?? 'Admin@1234',
    fullName: 'Super Administrator',
    department: 'Management',
    designation: 'System Administrator',
    rolePreset: SystemRolePreset.SUPER_ADMIN,
  });

  await seedUser({
    email: 'marketing@expobd.net',
    password: process.env['SEED_MARKETING_PASSWORD'] ?? 'Marketing@1234',
    fullName: 'Marketing Officer',
    department: 'Marketing',
    designation: 'Senior Marketing Executive',
    rolePreset: SystemRolePreset.MARKETING,
  });
}

main()
  .catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
