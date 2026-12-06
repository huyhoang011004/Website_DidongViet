import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { executeRevalidate } from '@/lib/revalidate';

export async function POST(request: NextRequest) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid JSON body' },
      { status: 400 },
    );
  }

  const result = executeRevalidate({
    providedSecret: request.headers.get('x-revalidate-secret'),
    expectedSecret: process.env.REVALIDATE_SECRET,
    body,
    revalidatePath,
    revalidateTag,
  });

  return NextResponse.json(result.body, { status: result.status });
}
