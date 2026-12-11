"use client";

import { useActionState, useEffect, useState } from "react";
import { Asterisk, ArrowUpRight } from "lucide-react";
import { submitApplication, type ApplicationState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ApplicationDialogProps {
  label: string;
  compact?: boolean;
}

const initialState: ApplicationState = { status: "idle", errors: {}, message: "" };

export default function ApplicationDialog({ label, compact = false }: ApplicationDialogProps) {
  const [state, action, pending] = useActionState(submitApplication, initialState);
  const [values, setValues] = useState({ name: "", university: "", motivation: "", telegram: "" });

  useEffect(() => {
    const firstError = Object.keys(state.errors)[0];
    if (firstError) document.getElementById(`application-${firstError}`)?.focus();
  }, [state]);

  const complete = state.status === "success" || state.status === "saved";

  return (
    <Dialog>
      <DialogTrigger render={<Button className={compact ? "min-h-11 rounded-full bg-white px-5 font-black text-[var(--ink)] hover:bg-secondary" : "min-h-14 rounded-full bg-[var(--ink)] px-7 text-base font-black text-white hover:bg-[var(--deep-sky)]"} />}>
        {label} <ArrowUpRight size={17} />
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-[22px] border-0 bg-white p-6 sm:max-w-xl sm:p-9">
        <DialogHeader>
          <Asterisk aria-hidden="true" className="mb-2 text-primary" size={36} strokeWidth={3} />
          <DialogTitle className="display text-4xl font-bold text-[var(--ink)]">Join the ELISE team</DialogTitle>
          <DialogDescription className="pt-1 text-base font-bold text-muted-foreground">We’d love to get to know you. Tell us a little about yourself.</DialogDescription>
        </DialogHeader>
        {complete ? (
          <div data-eid="fc0a-1" role="status" className="rounded-2xl bg-secondary p-5 font-bold leading-relaxed text-[var(--ink)]">{state.message}</div>
        ) : (
          <form data-eid="fc0a-2" action={action} noValidate className="grid gap-4">
            <div data-eid="fc0a-3" className="grid gap-2"><Label htmlFor="application-name" className="font-extrabold">Name</Label><Input id="application-name" name="name" autoComplete="name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} aria-invalid={!!state.errors.name} aria-describedby={state.errors.name ? "name-error" : undefined} className="min-h-12 rounded-xl bg-white" />{state.errors.name && <p data-eid="fc0a-4" id="name-error" className="text-sm font-bold text-destructive">{state.errors.name}</p>}</div>
            <div data-eid="fc0a-5" className="grid gap-2"><Label htmlFor="application-university" className="font-extrabold">University</Label><Input id="application-university" name="university" value={values.university} onChange={(event) => setValues({ ...values, university: event.target.value })} aria-invalid={!!state.errors.university} aria-describedby={state.errors.university ? "university-error" : undefined} className="min-h-12 rounded-xl bg-white" />{state.errors.university && <p data-eid="fc0a-6" id="university-error" className="text-sm font-bold text-destructive">{state.errors.university}</p>}</div>
            <div data-eid="fc0a-7" className="grid gap-2"><Label htmlFor="application-motivation" className="font-extrabold">Why do you wanna join us?</Label><Textarea id="application-motivation" name="motivation" value={values.motivation} onChange={(event) => setValues({ ...values, motivation: event.target.value })} aria-invalid={!!state.errors.motivation} aria-describedby={state.errors.motivation ? "motivation-error" : undefined} className="min-h-28 rounded-xl bg-white" />{state.errors.motivation && <p data-eid="fc0a-8" id="motivation-error" className="text-sm font-bold text-destructive">{state.errors.motivation}</p>}</div>
            <div data-eid="fc0a-9" className="grid gap-2"><Label htmlFor="application-telegram" className="font-extrabold">Telegram username</Label><Input id="application-telegram" name="telegram" placeholder="@username" value={values.telegram} onChange={(event) => setValues({ ...values, telegram: event.target.value })} aria-invalid={!!state.errors.telegram} aria-describedby={state.errors.telegram ? "telegram-error" : undefined} className="min-h-12 rounded-xl bg-white" />{state.errors.telegram && <p data-eid="fc0a-10" id="telegram-error" className="text-sm font-bold text-destructive">{state.errors.telegram}</p>}</div>
            <p data-eid="fc0a-11" className="text-sm leading-relaxed text-muted-foreground">Your application will be saved and shared with the ELISE team by email.</p>
            {state.status === "error" && <p data-eid="fc0a-12" role="alert" className="text-sm font-bold text-destructive">{state.message}</p>}
            <Button type="submit" disabled={pending} className="min-h-12 rounded-full text-base font-black">{pending ? "Sending application…" : "Send my application"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
