import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { askGemini, geminiTimeLimit, jpegPart, romanOnly, savedAnswer } from "./gemini";
import { HAALS, ITEM_IDS, SAME_SPOTS, type AiView } from "./marks";
import { photoUrl } from "./photo";

const items = z
  .array(z.object({ id: z.enum(ITEM_IDS), haal: z.enum(HAALS), wajah: z.string() }))
  .length(ITEM_IDS.length);
const replyShape = z.object({
  same_spot: z.enum(SAME_SPOTS),
  photo_quality: z.enum(["clear", "blurry"]),
  items,
});
const viewShape = z.object({ sameSpot: z.enum(SAME_SPOTS), items });

// next.config.ts makes sure this file travels with the server build.
let promptFile: Promise<string> | undefined;
const loadPrompt = () =>
  (promptFile ??= readFile(join(process.cwd(), "system-prompt.txt"), "utf8"));

function readView(json: unknown): AiView {
  const { same_spot: sameSpot, items } = replyShape.parse(json);
  if (new Set(items.map((item) => item.id)).size !== ITEM_IDS.length) {
    throw new Error("An item is missing from the answer");
  }
  return {
    sameSpot,
    items: items.map(({ id, haal, wajah }) => ({
      id,
      // A photo of another place proves nothing, whatever the model says about it.
      haal: sameSpot === "no" && haal === "resolved" ? "not_visible" : haal,
      // The prompt's own labels sometimes come back inside the sentence.
      wajah: romanOnly(
        wajah.replace(/\bbefore\b/gi, "pehli").replace(/\bafter\b/gi, "baad wali"),
        200,
      ),
    })),
  };
}

/** The saved answer for these two photos, if Gemini has already compared them. */
export async function savedView(before: string, after: string): Promise<AiView | null> {
  return savedAnswer(viewShape, await loadPrompt(), [before, after]);
}

/** Compare the report photo with the new one. Throws when Gemini gives no usable answer. */
export async function comparePhotos(
  before: { publicId: string; sha256: string },
  after: { bytes: Buffer; sha256: string },
): Promise<AiView> {
  const signal = geminiTimeLimit();
  const [prompt, photo] = await Promise.all([
    loadPrompt(),
    fetch(photoUrl(before.publicId), { signal }),
  ]);
  if (!photo.ok) throw new Error("The first photo did not load");
  return askGemini({
    prompt,
    photos: [before.sha256, after.sha256],
    parts: [
      { text: "BEFORE photo:" },
      jpegPart(Buffer.from(await photo.arrayBuffer())),
      { text: "AFTER photo:" },
      jpegPart(after.bytes),
    ],
    schema: replyShape,
    read: readView,
    // With less thinking the lighter models took leftover ash for a clean street.
    thinking: ThinkingLevel.HIGH,
    signal,
  });
}
