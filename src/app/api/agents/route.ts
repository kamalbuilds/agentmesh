import { NextResponse } from 'next/server';
import { initializeRegistry, getAllAgents } from '@/lib/coordination/registry';

export async function GET() {
  await initializeRegistry();
  const agents = getAllAgents();
  return NextResponse.json(agents);
}
