const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findExampleLinks() {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        content: {
          contains: 'example.com'
        }
      }
    });

    console.log(`Found ${tasks.length} tasks with example.com links:`);
    tasks.forEach(t => {
      console.log(`- [ID: ${t.id}] Title: ${t.title} | Content: ${t.content}`);
    });

  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

findExampleLinks();
