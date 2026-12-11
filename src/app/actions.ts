"use server";

import { db } from "@/db";
import { teamApplications } from "@/db/schema";
import { elise } from "@/content/elise";
import { sendEmail } from "@/lib/email";

type ApplicationField = "name" | "university" | "motivation" | "telegram";

export interface ApplicationState {
  status: "idle" | "error" | "success" | "saved";
  errors: Partial<Record<ApplicationField, string>>;
  message: string;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export async function submitApplication(_previous: ApplicationState, formData: FormData): Promise<ApplicationState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    university: String(formData.get("university") ?? "").trim(),
    motivation: String(formData.get("motivation") ?? "").trim(),
    telegram: String(formData.get("telegram") ?? "").trim(),
  };
  const errors: ApplicationState["errors"] = {};
  if (values.name.length < 2 || values.name.length > 100) errors.name = "Enter your name (2–100 characters).";
  if (values.university.length < 2 || values.university.length > 160) errors.university = "Enter your university (2–160 characters).";
  if (values.motivation.length < 10 || values.motivation.length > 4000) errors.motivation = "Tell us a little more (10–4,000 characters).";
  if (!/^@?[A-Za-z0-9_]{5,32}$/.test(values.telegram)) errors.telegram = "Enter a valid Telegram username, with or without @.";
  if (Object.keys(errors).length) return { status: "error", errors, message: "Please check the highlighted fields." };

  try {
    await db.insert(teamApplications).values(values);
  } catch {
    return { status: "error", errors: {}, message: "We couldn’t save your application. Please try again." };
  }

  const sent = await sendEmail({
    to: elise.email,
    subject: "New ELISE team application",
    fromName: "ELISE",
    html: `<h1>New team application</h1><p><strong>Name:</strong> ${escapeHtml(values.name)}</p><p><strong>University:</strong> ${escapeHtml(values.university)}</p><p><strong>Telegram:</strong> ${escapeHtml(values.telegram)}</p><p><strong>Why they want to join:</strong></p><p>${escapeHtml(values.motivation).replace(/\n/g, "<br>")}</p>`,
  });

  if (!sent) return { status: "saved", errors: {}, message: `Your application was saved, but we couldn’t notify the team. Please also contact us at ${elise.email}.` };
  return { status: "success", errors: {}, message: "Your application is on its way to the ELISE team. Thank you for wanting to join us!" };
}
