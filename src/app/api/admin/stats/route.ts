import { NextResponse } from 'next/server';
import { getAdminStats } from '@/lib/admin';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const db = getDb();
  const stats = getAdminStats(db);
  return NextResponse.json(stats, { status: 200 });
}
