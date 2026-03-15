const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanup() {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        content: {
          contains: 'example.com'
        }
      }
    });

    if (tasks.length === 0) {
      console.log('No placeholder links found.');
      return;
    }

    console.log(`Found ${tasks.length} tasks with placeholder links.`);
    console.log('To update these links, please edit them in the Admin Dashboard.');
    console.log('Printing list for reference:');
    
    tasks.forEach(t => {
      console.log(`- [${t.title}] Day ${t.day} | Current Content: ${t.content}`);
    });

  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanup();
