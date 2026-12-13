'use server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { isAdminEmail } from '@/lib/config';
import { decideApproval } from '@/lib/approvals';

export async function decide(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email)) return;
  const id = String(formData.get('id') || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await decideApproval(id, formData.get('ok') === '1');
  revalidatePath('/admin/persetujuan');
}
