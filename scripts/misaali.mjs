// Puts three sample reports on the clean-up list, one for each state. Their ids never change, so
// running this again resets the same three. Run it with: npm run misaali
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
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
  return { publicId, sha256 };
}

const hoursAgo = (hours) => new Date(Date.now() - hours * 3_600_000);

const [dirty, someLeft, clean] = await Promise.all(["kachra", "thora-baqi", "saaf"].map(photo));

// What Gemini really answered about these photos on 25 December 2026. Not written by hand.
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

const said = [{ id: "kachra", haal: "resolved" }];
const firstTry = (at) => ({
  at,
  name: "Ali",
  photo: someLeft,
  items: said,
  result: "adhoora",
  ai: sawSomeLeft,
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
  photo: dirty,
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
      photo: clean,
      items: said,
      result: "saaf",
      ai: sawClean,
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
console.log(`Misaali reports: ${await piles.countDocuments({ demo: true })}`);
await mongoose.disconnect();
