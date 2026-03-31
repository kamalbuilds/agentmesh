import { NextResponse } from 'next/server';
import { getAllReceipts, getReceiptChain } from '@/lib/coordination/engine';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId');

  if (taskId) {
    // Return ordered receipt chain for a specific task
    const chain = getReceiptChain(taskId);
    return NextResponse.json({ taskId, chain, length: chain.length });
  }

  const receipts = getAllReceipts();
  return NextResponse.json(receipts);
}
