const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = bcrypt.hashSync("test1234", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      passwordHash,
    },
  });

  const stack = await prisma.stack.create({
    data: {
      userId: user.id,
      name: "Alap Stack",
      supplements: {
        create: [
          { name: "Creatine monohydrate", doseAmount: 5, doseUnit: "g", timesPerDay: 1 },
          { name: "Vitamin D3", doseAmount: 4000, doseUnit: "IU", timesPerDay: 1 },
          { name: "Omega-3", doseAmount: 1000, doseUnit: "mg", timesPerDay: 2, notes: "With meals" },
          { name: "Magnesium", doseAmount: 400, doseUnit: "mg", timesPerDay: 1, notes: "Before bed" },
        ],
      },
    },
  });

  await prisma.stack.create({
    data: {
      userId: user.id,
      name: "Alvás Stack",
      supplements: {
        create: [
          { name: "Magnesium glycinate", doseAmount: 200, doseUnit: "mg", timesPerDay: 1, notes: "30 min before sleep" },
          { name: "L-Theanine", doseAmount: 200, doseUnit: "mg", timesPerDay: 1 },
          { name: "Zinc", doseAmount: 15, doseUnit: "mg", timesPerDay: 1 },
        ],
      },
    },
  });

  // Add some intake logs for the demo stack
  const today = new Date().toISOString().slice(0, 10);
  const supplements = await prisma.supplement.findMany({
    where: { stackId: stack.id },
  });

  for (const supp of supplements.slice(0, 2)) {
    await prisma.intakeLog.create({
      data: { supplementId: supp.id, date: today, timeSlot: "morning", taken: true },
    });
  }

  console.log("Seed complete.");
  console.log("Login: demo@example.com / test1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
