import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create Admin
  const adminPassword = await hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@centle.in' },
    update: {},
    create: {
      email: 'admin@centle.in',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=D04A02&color=fff',
    },
  });

  // Create Employees
  const empPassword = await hash('emp123', 10);

  await prisma.user.upsert({
    where: { email: 'alex@centle.in' },
    update: {
      startDate: new Date(Date.now() - 86400000 * 7), // Force update start date
    },
    create: {
      email: 'alex@centle.in',
      name: 'Alex Johnson',
      password: empPassword,
      role: 'EMPLOYEE',
      startDate: new Date(Date.now() - 86400000 * 7), // Started 3 days ago to show progression
      avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=random',
    },
  });

  await prisma.user.upsert({
    where: { email: 'sarah@centle.in' },
    update: {
      startDate: new Date(),
    },
    create: {
      email: 'sarah@centle.in',
      name: 'Sarah Smith',
      password: empPassword,
      role: 'EMPLOYEE',
      startDate: new Date(), // Started today
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Smith&background=random',
    },
  });

  // Create Tasks
  const tasks = [
    {
      day: 1,
      title: 'Welcome to Centle',
      description: 'Watch the welcome video from our CEO.',
      type: 'video',
      content: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      estimatedTime: '10 mins',
    },
    {
      day: 1,
      title: 'IT Setup Guide',
      description: 'Configure your laptop and install necessary software.',
      type: 'pdf',
      content: '/docs/it-setup.pdf',
      estimatedTime: '45 mins',
    },
    {
      day: 1,
      title: 'Join Slack Channels',
      description: 'Join #general, #random, and your team channel.',
      type: 'link',
      content: 'https://slack.com',
      estimatedTime: '5 mins',
    },
    {
      day: 2,
      title: 'Company Values',
      description: 'Read about our core values and mission.',
      type: 'text',
      content: 'Integrity, Innovation, and Impact are at the heart of everything we do...',
      estimatedTime: '20 mins',
    },
    {
      day: 3,
      title: 'Project Deep Dive',
      description: 'Review the documentation for your first project.',
      type: 'link',
      content: 'https://notion.so',
      estimatedTime: '1 hour',
    },
  ];

  for (const task of tasks) {
    // Check if task exists to avoid duplicates on re-seed
    const existing = await prisma.task.findFirst({
      where: { title: task.title, day: task.day }
    });
    if (!existing) {
      await prisma.task.create({
        data: task,
      });
    }
  }

  console.log('Seed data created.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
