import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import * as XLSX from 'xlsx';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const providedCourseId = formData.get('courseId') as string;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    if (jsonData.length === 0) {
      return NextResponse.json({ error: 'Excel file is empty' }, { status: 400 });
    }

    // Fetch all courses to map names (fallback if courseId not provided in formData)
    const courses = await prisma.course.findMany();
    const courseMap = new Map(courses.map(c => [c.title.toLowerCase().trim(), c.id]));

    let createdCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const row of jsonData as any[]) {
      const dayRaw = row['Day Number']?.toString().trim();
      const courseNameRaw = row['Course Assignment']?.toString() || '';
      const courseName = courseNameRaw.trim().toLowerCase();
      const title = row['Title']?.toString().trim();
      const type = row['Type']?.toString().trim().toLowerCase() || 'link';
      const description = row['Description']?.toString().trim() || '';
      const content = row['Content/URL']?.toString().trim() || '';
      const estimatedTime = row['Est. Time']?.toString().trim() || '';

      if (!dayRaw || (!providedCourseId && !courseName) || !title) {
        errors.push(`Invalid data in row: ${JSON.stringify(row)}`);
        continue;
      }

      const daysToCreate: number[] = [];
      if (dayRaw.includes('-')) {
        const parts = dayRaw.split('-');
        if (parts.length !== 2) {
          errors.push(`Invalid day format in row: ${JSON.stringify(row)}`);
          continue;
        }
        const startDay = parseInt(parts[0].trim());
        const endDay = parseInt(parts[1].trim());
        if (isNaN(startDay) || isNaN(endDay) || startDay > endDay) {
          errors.push(`Invalid day range in row (start must be <= end): ${JSON.stringify(row)}`);
          continue;
        }
        for (let d = startDay; d <= endDay; d++) {
          daysToCreate.push(d);
        }
      } else {
        const singleDay = parseInt(dayRaw);
        if (isNaN(singleDay)) {
          errors.push(`Invalid day number in row: ${JSON.stringify(row)}`);
          continue;
        }
        daysToCreate.push(singleDay);
      }

      const courseId = providedCourseId || courseMap.get(courseName);
      if (!courseId) {
        errors.push(`Course not found: "${courseNameRaw}"`);
        continue;
      }

      for (const day of daysToCreate) {
        // Check for duplicate
        const duplicate = await prisma.task.findFirst({
          where: {
            courseId,
            day,
            title
          }
        });

        if (duplicate) {
          skippedCount++;
          continue;
        }

        await prisma.task.create({
          data: {
            day,
            title,
            description,
            type,
            content,
            estimatedTime,
            courseId
          }
        });
        createdCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      createdCount, 
      skippedCount,
      errorLog: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to process file' }, { status: 500 });
  }
}
