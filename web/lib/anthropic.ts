import Anthropic from "@anthropic-ai/sdk";

// Sonnet is fast enough for the live Q&A + agent; swap to claude-opus-4-8 for max quality.
export const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

export function hasKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export function getClient(): Anthropic {
  return new Anthropic();
}
