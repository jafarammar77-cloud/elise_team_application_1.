import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="sky-grid flex min-h-dvh items-center justify-center px-6 py-20"><div className="max-w-lg rounded-3xl bg-white p-10"><h1 className="display text-5xl font-bold text-primary">Page not found</h1><p className="mt-5 text-lg font-bold text-foreground">We couldn’t find that page, but there’s plenty more to discover at ELISE.</p><Link href="/" className="mt-7 inline-flex min-h-11 items-center font-black text-primary underline underline-offset-4">Return to ELISE</Link></div></main>;
}
