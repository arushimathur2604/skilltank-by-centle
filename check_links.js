const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkLinks() {
  try {
    const tasks = await prisma.task.findMany({
      select: {
        id: true,
        title: true,
        content: true,
        courseId: true,
        type: true
      }
    });

    console.log('--- TASK LINKS ---');
    tasks.forEach(t => {
      console.log(`Title: ${t.title} | Type: ${t.type} | Content: ${t.content}`);
    });

  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLinks();
