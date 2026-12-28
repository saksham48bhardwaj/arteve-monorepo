import type { Metadata } from 'next';
import { WelcomePage } from '@arteve/shared/marketing/WelcomePage';

export const metadata: Metadata = {
  title: 'Find live music gigs in Ottawa',
  description: 'Build your musician profile, discover gig opportunities and apply directly to Ottawa venues and event organizers.',
  alternates: { canonical: '/welcome' },
  openGraph: {
    title: 'Find live music gigs in Ottawa | Arteve',
    description: 'Build your musician profile, discover gig opportunities and apply directly to Ottawa venues and event organizers.',
    url: '/welcome',
  },
};

export default function Page() {
  return <WelcomePage role="musician" />;
}
