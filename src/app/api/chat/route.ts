import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

import { buildSystemPrompt } from "@/lib/ai";
import { getAllAnimals } from "@/lib/firestore";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const apiKey = process.env.AI_MODEL_API_KEY;
  if (!apiKey) {
    return new Response("AI_MODEL_API_KEY not configured", { status: 503 });
  }
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;

  const { messages }: { messages: UIMessage[] } = await req.json();
  const animals = await getAllAnimals();
  const system = buildSystemPrompt(animals);

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system,
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
