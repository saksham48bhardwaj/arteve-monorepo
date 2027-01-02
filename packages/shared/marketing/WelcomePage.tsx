import Image from 'next/image';
import Link from 'next/link';

const content = {
  musician: {
    headline: 'Find your next stage.',
    description: 'Connect with Ottawa venues and event organizers, discover paid gig opportunities and show them what you can do.',
    cta: 'Join as a musician',
    otherLabel: 'I book musicians',
    otherUrl: 'https://organizer.arteve.in/welcome',
    heroAlt: 'Musician performing live',
    steps: [
      ['Show your sound', 'Create a profile with your experience, genres and music.'],
      ['Find opportunities', 'Discover gigs and apply to the ones that suit you.'],
      ['Arrange your booking', 'Message organizers and agree on the details of your performance.'],
    ],
  },
  organizer: {
    headline: 'Bring your venue to life.',
    description: 'Discover local musicians, share paid performance opportunities and arrange live music bookings in Ottawa.',
    cta: 'Join as an organizer',
    otherLabel: 'I am a musician',
    otherUrl: 'https://arteve.in/welcome',
    heroAlt: 'A crowd enjoying a live performance',
    steps: [
      ['Share your gig', 'Post the date, location, requirements and performance details.'],
      ['Discover local talent', 'Explore musician profiles and review applications.'],
      ['Arrange the performance', 'Talk directly to musicians and manage your bookings.'],
    ],
  },
} as const;

export function WelcomePage({ role }: { role: keyof typeof content }) {
  const copy = content[role];
  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/welcome" aria-label="Arteve home">
          <Image src="/images/arteve_logo.png" alt="Arteve" width={120} height={32} priority className="h-auto w-[104px] sm:w-[120px]" />
        </Link>
        <nav aria-label="Account" className="flex items-center gap-4 text-sm font-semibold sm:gap-6">
          <a href={copy.otherUrl} className="text-ink-muted hover:underline">{copy.otherLabel}</a>
          <Link href="/login" className="text-ink-strong hover:underline">Sign in</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-10 pt-5 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:py-16">
        <div className="flex flex-col items-start">
          <p className="mb-4 text-sm font-semibold tracking-wide text-ink-muted">Arteve · Ottawa</p>
          <h1 className="font-display max-w-xl text-5xl leading-[1.04] tracking-tight text-ink-strong sm:text-6xl lg:text-7xl">{copy.headline}</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-muted">{copy.description}</p>
          <Link href="/login?mode=signup" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#34546d] px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#294258] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#34546d]">
            {copy.cta}
          </Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-sunken sm:aspect-[5/4]">
          <Image src="/images/hero.png" alt={copy.heroAlt} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" priority />
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="border-y border-line bg-surface-sunken">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <h2 id="how-it-works" className="font-display text-3xl text-ink-strong sm:text-4xl">How it works</h2>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {copy.steps.map(([title, description]) => (
              <article key={title} className="border-t-2 border-[#8db4cf] pt-5">
                <h3 className="text-lg font-semibold text-ink-strong">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-muted sm:px-8">
        <span>Arteve</span>
        <nav aria-label="Legal" className="flex flex-wrap gap-5">
          <Link href="/terms" className="hover:underline">Terms</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
          <a href={copy.otherUrl} className="hover:underline">{copy.otherLabel}</a>
        </nav>
      </footer>
    </main>
  );
}
