'use server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { getSiteByUserId } from '@/lib/sites';
import { deleteMessage, markAllRead, setInbox } from '@/lib/inbox';

async function mySite() {
  const id = (await auth())?.user?.id;
  return id ? getSiteByUserId(id) : null;
}

export async function removeMessage(formData: FormData): Promise<void> {
  const site = await mySite();
  const id = String(formData.get('id') || '');
  if (!site || !/^[0-9a-f-]{36}$/i.test(id)) return;
  await deleteMessage(site.id, id);
  revalidatePath('/dashboard/pesan');
}

export async function readAll(): Promise<void> {
  const site = await mySite();
  if (!site) return;
  await markAllRead(site.id);
  revalidatePath('/dashboard/pesan');
}

export async function toggleInbox(formData: FormData): Promise<void> {
  const id = (await auth())?.user?.id;
  if (!id) return;
  await setInbox(id, formData.get('on') === '1');
  revalidatePath('/dashboard/pesan');
}
