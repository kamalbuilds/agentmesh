import { NextResponse } from 'next/server';
import { getAllActivities } from '@/lib/coordination/engine';

export async function GET() {
  const activities = getAllActivities();
  return NextResponse.json(activities);
}
