import { prisma } from './src/lib/prisma';

beforeAll(async () => {
  await prisma.job.deleteMany();
  await prisma.cliente.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

