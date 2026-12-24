// Puts three sample reports on the clean-up list, one for each state. Their ids never change, so
// running this again resets the same three. Run it with: npm run misaali
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { GoogleGenAI } from "@google/genai";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";

const { env } = process;
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function photo(name) {
  const file = new URL(`./misaali/${name}.jpg`, import.meta.url);
  const bytes = await readFile(file);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  // Named after its bytes: the same photo is stored once, and a new photo gets a new link.
  const publicId = `saafproof/misaal-${sha256.slice(0, 16)}`;
  await cloudinary.uploader.upload(`data:image/jpeg;base64,${bytes.toString("base64")}`, {
    public_id: publicId,
    type: "authenticated",
    overwrite: false,
    timeout: 30_000,
  });
  return { publicId, sha256, bytes };
}

const hoursAgo = (hours) => new Date(Date.now() - hours * 3_600_000);

const [dirty, someLeft, clean] = await Promise.all(["kachra", "thora-baqi", "saaf"].map(photo));

// What Gemini really answered on 25 December 2026 about the first photos, which had drawn garbage.
// Not written by hand, and only ever used for exactly those photos.
const DRAWN = ["ef39cf6975abf0e2", "1f732046e318e6e7", "076b8e4c2d735b62"];
const sawSomeLeft = {
  sameSpot: "yes",
  items: [
    { id: "kachra", haal: "remaining", wajah: "Kachre ka dher abhi bhi gali mein maujud hai." },
    { id: "raakh", haal: "not_present", wajah: "Raakh ya jalne ke nishanaat nahi hain." },
    { id: "pani", haal: "not_present", wajah: "Pani ka jama hona nazar nahi araha." },
    { id: "gaad", haal: "not_present", wajah: "Gaad ya keechad nahi hai." },
    { id: "janwar", haal: "not_present", wajah: "Janwar ka fuzla ya laash nahi hai." },
    {
      id: "dhakkan",
      haal: "resolved",
      wajah: "Manhole ka dhakkan apni jagah par theek tarah se laga hua hai.",
    },
  ],
};
const sawClean = {
  sameSpot: "yes",
  items: [
    { id: "kachra", haal: "resolved", wajah: "Kachra saaf ho gaya hai." },
    { id: "raakh", haal: "not_present", wajah: "Raakh mojood nahi hai." },
    { id: "pani", haal: "not_present", wajah: "Pani mojood nahi hai." },
    { id: "gaad", haal: "not_present", wajah: "Gaad mojood nahi hai." },
    { id: "janwar", haal: "not_present", wajah: "Janwar ka fuzla mojood nahi hai." },
    { id: "dhakkan", haal: "resolved", wajah: "Manhole ka dhakkan apni jagah par mojood hai." },
  ],
};

const IDS = ["kachra", "raakh", "pani", "gaad", "janwar", "dhakkan"];
const HAALS = ["resolved", "remaining", "not_visible", "not_present"];
const text = (...values) => ({ type: "string", ...(values.length && { enum: values }) });
const object = (properties) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
});
const answerShape = object({
  same_spot: text("yes", "no", "unsure"),
  photo_quality: text("clear", "blurry"),
  items: {
    type: "array",
    minItems: IDS.length,
    maxItems: IDS.length,
    items: object({ id: text(...IDS), haal: text(...HAALS), wajah: text() }),
  },
});

/** Asks Gemini about new photos. Undefined without an answer: the slip then says so. */
async function askGemini(before, after) {
  const prompt = await readFile(new URL("../system-prompt.txt", import.meta.url), "utf8");
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const jpeg = ({ bytes }) => ({
    inlineData: { mimeType: "image/jpeg", data: bytes.toString("base64") },
  });
  for (const model of (env.GEMINI_MODEL ?? "").split(",").map((name) => name.trim())) {
    try {
      const reply = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ text: "BEFORE photo:" }, jpeg(before), { text: "AFTER photo:" }, jpeg(after)],
          },
        ],
        config: {
          systemInstruction: prompt,
          responseMimeType: "application/json",
          responseJsonSchema: answerShape,
          thinkingConfig: { thinkingLevel: "HIGH" },
          abortSignal: AbortSignal.timeout(45_000),
        },
      });
      const { same_spot: sameSpot, items } = JSON.parse(reply.text ?? "");
      if (new Set(items.map((item) => item.id)).size !== IDS.length) throw new Error("item");
      return { sameSpot, items };
    } catch (error) {
      console.warn(`${model}: koi jawab nahi`, error.status ?? error.name);
    }
  }
}

const drawn = [dirty, someLeft, clean].every((photo, i) => photo.sha256.startsWith(DRAWN[i]));
const [seenSomeLeft, seenClean] = drawn
  ? [sawSomeLeft, sawClean]
  : await Promise.all([askGemini(dirty, someLeft), askGemini(dirty, clean)]);

// A sample whose status and slip disagree would be a lie, so nothing is saved then.
const garbage = (seen) => seen?.items.find((item) => item.id === "kachra").haal;
if (seenSomeLeft && garbage(seenSomeLeft) !== "remaining") {
  throw new Error("thora-baqi.jpg: Gemini ko bacha hua kachra nazar nahi aaya");
}
if (seenClean && (seenClean.sameSpot === "no" || garbage(seenClean) !== "resolved")) {
  throw new Error("saaf.jpg: Gemini ko gali saaf nahi lagi");
}

const stored = ({ publicId, sha256 }) => ({ publicId, sha256 });
const said = [{ id: "kachra", haal: "resolved" }];
const firstTry = (at) => ({
  at,
  name: "Ali",
  photo: stored(someLeft),
  items: said,
  result: "adhoora",
  ...(seenSomeLeft && { ai: seenSomeLeft }),
});

const report = (id, status, nishani, [lng, lat], createdAt, attempts) => ({
  _id: `misaal-${id}`,
  kind: "kachra",
  hazards: [],
  recyclables: [
    { name: "Plastic ki botal", material: "plastic" },
    { name: "Gatte ka dabba", material: "gatta" },
    { name: "Kaghaz", material: "kaghaz" },
  ],
  volunteerOk: true,
  loc: { type: "Point", coordinates: [lng, lat] },
  nishani,
  photo: stored(dirty),
  status,
  attempts,
  demo: true,
  createdAt,
});

const reports = [
  report("baqi", "open", "Misaali gali 1, Saddar", [67.0279, 24.8613], hoursAgo(1), []),
  report("adhoora", "adhoora", "Misaali gali 2, Saddar", [67.0301, 24.8588], hoursAgo(5), [
    firstTry(hoursAgo(2)),
  ]),
  report("saaf", "saaf", "Misaali gali 3, Saddar", [67.0248, 24.8569], hoursAgo(28), [
    firstTry(hoursAgo(25)),
    {
      at: hoursAgo(22),
      name: "Sana",
      photo: stored(clean),
      items: said,
      result: "saaf",
      ...(seenClean && { ai: seenClean }),
    },
  ]),
];

await mongoose.connect(env.MONGODB_URI, {
  dbName: env.MONGODB_DATABASE,
  serverSelectionTimeoutMS: 15_000,
});
const piles = mongoose.connection.db.collection("piles");
await piles.bulkWrite(
  reports.map((row) => ({
    replaceOne: { filter: { _id: row._id }, replacement: row, upsert: true },
  })),
);
console.log(`AI ke asli jawab: ${[seenSomeLeft, seenClean].filter(Boolean).length} / 2`);
console.log(`Misaali reports: ${await piles.countDocuments({ demo: true })}`);
await mongoose.disconnect();
