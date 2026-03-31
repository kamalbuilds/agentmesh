import { NextResponse } from 'next/server';
import { submitTask, getAllTasks } from '@/lib/coordination/engine';

export async function POST(request: Request) {
  try {
    const { description } = await request.json();

    if (!description || typeof description !== 'string') {
      return NextResponse.json(
        { error: 'description is required' },
        { status: 400 }
      );
    }

    const task = await submitTask(description);
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const tasks = getAllTasks();
  return NextResponse.json(tasks);
}
