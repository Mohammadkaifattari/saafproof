import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { ApiError, GoogleGenAI, ThinkingLevel, type Part } from "@google/genai";
import { z } from "zod";
import { AiResult } from "./models";
import { errorName } from "./server";

const WAITS_MS = [2_000, 5_000];
/** A model that takes longer than this gets company from the next one. */
const NEXT_MODEL_MS = 5_000;
/** Asked before the models in GEMINI_MODEL: these answered in seconds when the big ones hung. */
const QUICK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

export const geminiTimeLimit = (ms = 45_000) => AbortSignal.timeout(ms);

export const jpegPart = (bytes: Buffer): Part => ({
  inlineData: { mimeType: "image/jpeg", data: bytes.toString("base64") },
});

/** The quick models, then the one or several in GEMINI_MODEL, with commas between them. */
const modelNames = () => [
  ...new Set([
    ...QUICK_MODELS,
    ...(process.env.GEMINI_MODEL ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  ]),
];

/** The same model, prompt and photos always give the same key, so an answer can be reused. */
const keyOf = (model: string, prompt: string, photos: string[]) =>
  createHash("sha256")
    .update([model, createHash("sha256").update(prompt).digest("hex"), ...photos].join("|"))
    .digest("hex");

/** Drop text in Urdu or Hindi script: everything on screen is Roman Urdu. */
export function romanOnly(text: string, max: number): string {
  return /[\u0600-\u06ff\u0900-\u097f]/.test(text) ? "" : text.trim().slice(0, max);
}

export async function savedAnswer<T>(
  shape: z.ZodType<T>,
  prompt: string,
  photos: string[],
): Promise<T | null> {
  const keys = modelNames().map((model) => keyOf(model, prompt, photos));
  const row = await AiResult.findOne({ _id: { $in: keys } }).lean();
  return row ? (shape.safeParse(row.answer).data ?? null) : null;
}

type Question<T> = {
  prompt: string;
  /** Hashes of the photos in `parts`, for the saved copy. */
  photos: string[];
  parts: Part[];
  schema: z.ZodType;
  /** Checks the JSON and turns it into our own shape. Throws when it cannot be trusted. */
  read: (json: unknown) => T;
  thinking: ThinkingLevel;
  signal: AbortSignal;
};

/** One model, asked again after a server error or an answer that cannot be used. */
async function askModel<T>(
  model: string,
  question: Question<T>,
  signal: AbortSignal,
  onFail: () => void,
): Promise<T> {
  const { prompt, photos, parts, schema, read, thinking } = question;
  const { $schema: _, ...responseJsonSchema } = z.toJSONSchema(schema);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const waits = [...WAITS_MS];

  while (true) {
    signal.throwIfAborted();
    try {
      const reply = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: prompt,
          responseMimeType: "application/json",
          responseJsonSchema,
          thinkingConfig: { thinkingLevel: thinking },
          abortSignal: signal,
        },
      });
      const answer = read(JSON.parse(reply.text ?? ""));
      await AiResult.updateOne(
        { _id: keyOf(model, prompt, photos) },
        { $setOnInsert: { answer, at: new Date() } },
        { upsert: true },
      );
      return answer;
    } catch (error) {
      onFail();
      if (signal.aborted) throw error;
      const status = error instanceof ApiError ? error.status : 0;
      console.warn("gemini:", model, errorName(error), status);
      // 4xx will not change on a second try. 429 means this model's quota is used up.
      const wait = waits.shift();
      if (wait === undefined || (status >= 400 && status < 500)) throw error;
      await sleep(wait, undefined, { signal });
    }
  }
}

/**
 * Ask Gemini and keep the answer. The next model joins in when the one before it fails or is
 * slow, and the first usable answer wins. Throws when there is none in time.
 */
export async function askGemini<T>(question: Question<T>): Promise<T> {
  const finished = new AbortController();
  const signal = AbortSignal.any([question.signal, finished.signal]);
  let turn: Promise<unknown> = Promise.resolve();
  const answers = modelNames().map((model) => {
    const { promise: failed, resolve: onFail } = Promise.withResolvers<void>();
    const answer = turn.then(() => askModel(model, question, signal, onFail));
    const slow = () => sleep(NEXT_MODEL_MS, undefined, { signal }).catch(() => {});
    turn = turn.then(() => Promise.race([failed, slow()]));
    return answer;
  });
  try {
    return await Promise.any(answers);
  } finally {
    finished.abort();
  }
}
