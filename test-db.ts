import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

prisma.admin.findMany()
  .then(admins => console.log('Admins:', admins))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
