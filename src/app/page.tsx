import type { Metadata } from "next";
import Image from "next/image";
import { Asterisk, GraduationCap, HeartPulse, Megaphone, Microscope, MoveUpRight } from "lucide-react";
import ApplicationDialog from "@/components/application/ApplicationDialog";
import { elise } from "@/content/elise";

export const metadata: Metadata = {
  title: "ELISE | Learn, Lead, Inspire",
  description: "Discover ELISE’s vision, mission and student-led teams, and apply to join us.",
  openGraph: { title: "ELISE | Learn, Lead, Inspire", description: "A student community turning medical knowledge into meaningful action.", type: "website" },
  twitter: { card: "summary_large_image", title: "ELISE | Learn, Lead, Inspire", description: "A student community turning medical knowledge into meaningful action." },
};

const teams = [
  { title: "Health Awareness", icon: HeartPulse },
  { title: "Medical Education", icon: GraduationCap },
  { title: "Media & Public Relations", icon: Megaphone },
  { title: "Research & Academic", icon: Microscope },
];

export default function Home() {
  return (
    <main data-eid="3393-1" id="main">
      <div data-eid="3393-2" className="sky-grid overflow-hidden">
        <header data-eid="3393-3" className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-5 md:px-10">
          <a data-eid="3393-4" href="#home" aria-label="ELISE home" className="shrink-0">
            <Image src="/elise-logo.png" alt="ELISE — Learn, Lead, Inspire" width={190} height={81} priority className="h-auto w-[150px] sm:w-[190px]" />
          </a>
          <nav data-eid="3393-5" aria-label="Main navigation" className="hidden items-center gap-8 font-extrabold text-[var(--ink)] md:flex">
            <a data-eid="3393-6" className="hover:underline" href="#vision">Our vision</a>
            <a data-eid="3393-7" className="hover:underline" href="#mission">Our mission</a>
            <a data-eid="3393-8" className="hover:underline" href="#teams">Our teams</a>
          </nav>
          <ApplicationDialog label="Join the team" compact />
        </header>

        <section data-eid="3393-9" id="home" className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-16 pt-8 md:px-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-20 lg:pb-28 lg:pt-16">
          <div data-eid="3393-10" className="relative max-w-2xl">
            <Asterisk aria-hidden="true" size={52} strokeWidth={3} className="absolute -right-2 -top-8 text-white sm:right-12" />
            <p data-eid="3393-11" className="mb-5 text-base font-black tracking-wide text-[var(--ink)]">LEARN, LEAD, INSPIRE</p>
            <h1 data-eid="3393-12" className="display max-w-[10ch] text-[clamp(3.9rem,8vw,7rem)] font-bold leading-[.96] tracking-[-.03em] text-white">Together, we make a difference.</h1>
            <p data-eid="3393-13" className="mt-7 max-w-lg text-lg font-bold leading-relaxed text-[var(--ink)] sm:text-xl">We’re a student community turning medical knowledge into meaningful action.</p>
            <div data-eid="3393-14" className="mt-8 flex flex-wrap items-center gap-5">
              <ApplicationDialog label="Apply to join ELISE" />
              <a data-eid="3393-15" href="#vision" className="inline-flex min-h-11 items-center gap-2 font-black text-[var(--ink)] underline underline-offset-4">Get to know us <MoveUpRight size={17} /></a>
            </div>
          </div>
          <div data-eid="3393-16" className="relative mx-auto w-full max-w-[550px] pb-10 pr-7 sm:pr-14">
            <div data-eid="3393-17" className="paper-window bg-[var(--sky)]">
              <div data-eid="3393-18" className="window-bar"><span data-eid="3393-19" /><span data-eid="3393-20" /><span data-eid="3393-21" /></div>
              <Image src="/elise-team.png" alt="Medical professionals celebrating together" width={730} height={384} priority className="aspect-[1.65] w-full object-cover" />
            </div>
            <div data-eid="3393-22" className="absolute -bottom-2 right-0 w-[45%] rotate-3 border-[7px] border-white bg-white shadow-lg sm:w-[42%]">
              <Image src="/elise-community.png" alt="Medical team joining their hands together" width={338} height={286} className="aspect-[1.18] w-full object-cover" />
            </div>
            <Asterisk aria-hidden="true" size={63} strokeWidth={3} className="absolute -left-5 -bottom-5 text-white" />
          </div>
        </section>
      </div>

      <section data-eid="3393-23" id="vision" className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 md:grid-cols-[.7fr_1.3fr] md:px-10 md:py-28">
        <div data-eid="3393-24"><span data-eid="3393-25" className="display text-lg font-semibold text-primary">The future we see</span><h2 data-eid="3393-26" className="display mt-2 text-5xl font-bold leading-none text-[var(--ink)] sm:text-6xl">Our vision<span data-eid="3393-27" className="text-primary">.</span></h2></div>
        <div data-eid="3393-28"><p data-eid="3393-29" className="display max-w-[800px] text-2xl font-medium leading-[1.35] text-[var(--ink)] sm:text-3xl">{elise.vision}</p><div data-eid="3393-30" className="mt-9 flex items-start gap-4 border-t border-border pt-6"><Asterisk aria-hidden="true" className="mt-1 shrink-0 text-primary" size={32} strokeWidth={3} /><blockquote data-eid="3393-31"><p data-eid="3393-32" className="font-bold text-muted-foreground">“{elise.quote}”</p><cite data-eid="3393-33" className="mt-2 block text-sm font-extrabold not-italic text-primary">{elise.quoteAuthor}</cite></blockquote></div></div>
      </section>

      <section data-eid="3393-34" id="mission" className="sky-grid px-5 py-20 md:px-10 md:py-24">
        <div data-eid="3393-35" className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[1fr_.55fr] lg:gap-20">
          <div data-eid="3393-36" className="relative rounded-[22px] bg-white p-7 sm:p-12"><Asterisk aria-hidden="true" size={54} strokeWidth={3} className="absolute right-6 top-6 text-[var(--sky)]" /><h2 data-eid="3393-37" className="display pr-12 text-5xl font-bold leading-none text-primary sm:text-6xl">Our mission</h2><p data-eid="3393-38" className="mt-7 max-w-[28ch] text-xl font-extrabold leading-relaxed text-[var(--ink)] sm:text-2xl">{elise.mission}</p></div>
          <div data-eid="3393-39" className="mx-auto w-full max-w-[330px] rotate-2 border-[9px] border-white bg-white pb-7 shadow-lg"><Image src="/elise-outreach.png" alt="A medical student helping a patient in the community" width={342} height={408} className="aspect-[.84] w-full object-cover" /><p data-eid="3393-40" className="display pt-4 text-center text-lg font-semibold text-primary">Knowledge in action</p></div>
        </div>
      </section>

      <section data-eid="3393-41" id="teams" className="mx-auto max-w-[1280px] px-5 py-20 md:px-10 md:py-28">
        <div data-eid="3393-42" className="flex flex-wrap items-end justify-between gap-6"><div data-eid="3393-43"><p data-eid="3393-44" className="text-lg font-black text-primary">There’s a place for you here.</p><h2 data-eid="3393-45" className="display mt-2 text-5xl font-bold leading-none text-[var(--ink)] sm:text-6xl">Meet the teams</h2></div><p data-eid="3393-46" className="max-w-sm font-bold text-muted-foreground">Four ways to learn, lead and inspire with ELISE.</p></div>
        <div data-eid="3393-47" className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t-2 border-primary pt-8 md:grid-cols-4">{teams.map(({ title, icon: Icon }) => <div data-eid="3393-48" key={title} className="min-w-0"><Icon aria-hidden="true" size={43} strokeWidth={1.8} className="text-primary" /><h3 data-eid="3393-49" className="display mt-5 max-w-[12ch] text-2xl font-semibold leading-tight text-[var(--ink)]">{title}</h3></div>)}</div>
      </section>

      <section data-eid="3393-50" className="sky-grid px-5 py-16 text-center md:px-10 md:py-20"><Asterisk aria-hidden="true" size={42} strokeWidth={3} className="mx-auto text-white" /><h2 data-eid="3393-51" className="display mt-4 text-5xl font-bold leading-tight text-white sm:text-6xl">Ready to make an impact?</h2><p data-eid="3393-52" className="mx-auto mt-4 max-w-xl text-lg font-extrabold text-[var(--ink)]">Bring your curiosity, your ideas, and your passion to ELISE.</p><div data-eid="3393-53" className="mt-7"><ApplicationDialog label="Apply to join ELISE" /></div></section>
      <footer data-eid="3393-54" className="flex flex-wrap items-center justify-between gap-4 px-5 py-7 text-sm font-extrabold text-[var(--ink)] md:px-10"><p data-eid="3393-55" className="flex items-center gap-2">ELISE <Asterisk aria-hidden="true" size={16} className="text-primary" /> {elise.tagline}</p><a data-eid="3393-56" href={`mailto:${elise.email}`} className="underline underline-offset-4">Contact us: {elise.email}</a></footer>
    </main>
  );
}
