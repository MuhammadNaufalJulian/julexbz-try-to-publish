import type { Metadata } from 'next';
import PaketPoster from '@/components/PaketPoster';

export const metadata: Metadata = {
  alternates: { canonical: '/mulai' },
  title: 'Paket Situs + Kartu Digital | julexbz.com',
  description: 'Semua yang kamu dapat saat berlangganan: situs pribadi, kartu 3D, CV PDF, template, dashboard edit, dan terbit otomatis setelah bayar.',
};

export default function Page() {
  return <PaketPoster />;
}
