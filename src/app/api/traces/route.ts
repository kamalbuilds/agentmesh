import { NextResponse } from 'next/server';
import { getTraceEvents } from '@/lib/coordination/engine';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId') ?? undefined;
  const traces = getTraceEvents(taskId);
  return NextResponse.json(traces);
}
