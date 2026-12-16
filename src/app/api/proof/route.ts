import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { setHideProof } from '@/lib/proof';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const userId = (await auth())?.user?.id;
  if (!userId) return NextResponse.json({ ok: false, error: 'Sesi habis. Masuk lagi.' }, { status: 401 });
  let body: { hide?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Data tidak terbaca.' }, { status: 400 });
  }
  await setHideProof(userId, body.hide === true);
  return NextResponse.json({ ok: true });
}
