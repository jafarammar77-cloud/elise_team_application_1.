"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main id="main" className="sky-grid flex min-h-dvh items-center justify-center px-6 py-20"><div className="max-w-lg rounded-3xl bg-white p-10"><h1 className="display text-5xl font-bold text-primary">Something went wrong</h1><p className="mt-5 text-lg font-bold text-foreground">We couldn’t load this page. Please try again.</p><Button onClick={reset} className="mt-7 min-h-11 rounded-full px-6 font-black">Try again</Button></div></main>;
}
