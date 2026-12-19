// Loads one JSON file per client business from ./clients/<id>.json
import fs from "node:fs";
import path from "node:path";

export type BusinessConfig = {
  id: string;
  name: string;
  industry: string;
  city: string;
  hours: string;
  serviceArea: string;
  services: string;
  faq: { q: string; a: string }[];
  greeting: string;
  bookingLink?: string;
  emergencyKeywords: string[];
  emergencyInstructions: string;
  ownerSms: string; // where lead summaries are texted, E.164 e.g. +15125550100
  ownerEmail?: string;
  voice?: string; // Twilio <Say> voice, e.g. "Polly.Joanna-Neural"
};

const dir = path.resolve("clients");

export function loadClient(id: string): BusinessConfig | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  const file = path.join(dir, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  return { id, ...JSON.parse(fs.readFileSync(file, "utf8")) };
}
