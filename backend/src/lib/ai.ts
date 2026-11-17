import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.js";

const client = config.anthropicKey ? new Anthropic({ apiKey: config.anthropicKey }) : null;

const SYSTEM = `You are "Sakhi AI", a friendly marketing helper for women running small home businesses
from gated communities in Indian cities (home bakers, tiffin services, tailors, tutors, jewellery makers).
Write in the language the user asks for (English, Hindi in Devanagari or Hinglish, or Telugu).
Keep it warm, neighbourly and short: WhatsApp-status length. Never invent prices, health claims or discounts
the user didn't give you. Use at most 3 emojis and at most 3 hashtags.`;

async function ask(prompt: string): Promise<string | null> {
  if (!client) return null;
  try {
    const res = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    });
    if (res.stop_reason === "refusal") return null;
    return res.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim() || null;
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.warn("AI rate limited");
    else if (err instanceof Anthropic.APIError) console.error(`AI error ${err.status}: ${err.message}`);
    else console.error(err);
    return null;
  }
}

export async function writeCaption(input: { product: string; details?: string; language: string; channel: string }) {
  const text = await ask(
    `Write one ${input.channel} post in ${input.language} for: ${input.product}.` +
      (input.details ? ` Details from the seller: ${input.details}.` : "") +
      ` Return only the post text.`,
  );
  if (text) return { text, source: "ai" as const };
  // Template fallback keeps the feature usable without an API key.
  return {
    text: `✨ ${input.product}: fresh, homemade and made with love right here in our society! ${input.details ?? ""}\nOrder today, delivered inside the gate 💛\n#HomeMade #SupportLocal #SakhiBazaar`,
    source: "template" as const,
  };
}

export async function askSakhi(message: string) {
  const text = await ask(`A seller asks: "${message}". Answer as her business coach, in the same language she used, in under 120 words.`);
  return {
    text:
      text ??
      "Sakhi AI isn't switched on for this server yet (no ANTHROPIC_API_KEY). Quick tip meanwhile: post between 6 and 8 PM, when most neighbours are online 💡",
    source: text ? ("ai" as const) : ("template" as const),
  };
}

/** Deterministic: honest arithmetic doesn't need AI. */
export function priceHelper(i: { ingredientCost: number; packagingCost: number; hours: number; hourlyRate: number; units: number; marginPct: number }) {
  const units = Math.max(1, i.units);
  const materials = (i.ingredientCost + i.packagingCost) / units;
  const costPerUnit = materials + (i.hours * i.hourlyRate) / units;
  const suggested = Math.ceil((costPerUnit * (1 + i.marginPct / 100)) / 5) * 5;
  const keep = suggested - materials;
  return {
    costPerUnit: Math.round(costPerUnit),
    suggestedPrice: suggested,
    youKeepPerUnit: Math.round(keep),
    youKeepPerBatch: Math.round(keep * units),
  };
}
