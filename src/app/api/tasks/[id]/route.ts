import { NextResponse } from 'next/server';
import { getTask, getReceiptsByTask } from '@/lib/coordination/engine';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const task = getTask(id);

  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  const receipts = getReceiptsByTask(id);
  return NextResponse.json({ ...task, receipts });
}
