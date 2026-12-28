import type { Metadata } from 'next';
import { WelcomePage } from '@arteve/shared/marketing/WelcomePage';

export const metadata: Metadata = {
  title: 'Book local musicians in Ottawa',
  description: 'Post live music opportunities, discover local talent and coordinate bookings with musicians in Ottawa.',
  alternates: { canonical: '/welcome' },
  openGraph: {
    title: 'Book local musicians in Ottawa | Arteve',
    description: 'Post live music opportunities, discover local talent and coordinate bookings with musicians in Ottawa.',
    url: '/welcome',
  },
};

export default function Page() {
  return <WelcomePage role="organizer" />;
}
