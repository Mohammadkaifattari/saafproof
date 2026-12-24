import { createHash } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { PHOTO_MAX_BYTES } from "./kinds";
import { errorName } from "./server";
import type { ErrorCode } from "./words";

function client() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary settings are missing");
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

/** JPEG files start with FF D8 FF, whatever the file name says. */
function looksLikeJpeg(bytes: Buffer): boolean {
  return bytes.length > 100 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

type PhotoForm = { form: FormData; bytes: Buffer; sha256: string };

/** Read a form with a `photo` in it and refuse anything that is not a small JPEG. */
export async function readPhotoForm(
  request: Request,
): Promise<PhotoForm | { error: ErrorCode; status: number }> {
  // Refuse oversized bodies before reading them. The extra room is for the other fields.
  if (Number(request.headers.get("content-length") ?? 0) > PHOTO_MAX_BYTES + 20_000) {
    return { error: "photo_big", status: 413 };
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { error: "bad_request", status: 400 };
  }
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return { error: "photo_missing", status: 400 };
  if (photo.size > PHOTO_MAX_BYTES) return { error: "photo_big", status: 413 };
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (!looksLikeJpeg(bytes)) return { error: "photo_bad", status: 400 };
  return { form, bytes, sha256: createHash("sha256").update(bytes).digest("hex") };
}

export class BadPhotoError extends Error {
  name = "BadPhotoError";
}

/** Carries a short code such as ECONNRESET or 503, which is safe to log. */
class UploadError extends Error {
  constructor(readonly code: string) {
    super("Photo upload failed");
    this.name = `UploadError ${code}`;
  }
}

function uploadOnce(bytes: Buffer, id: string): Promise<string> {
  const { uploader } = client();
  return new Promise((resolve, reject) => {
    uploader
      .upload_stream(
        {
          public_id: `saafproof/${id}`,
          type: "authenticated",
          resource_type: "image",
          allowed_formats: ["jpg"],
          overwrite: false,
          timeout: 20_000,
        },
        (error, result) => {
          if (result) return resolve(result.public_id);
          if (error?.http_code === 400) return reject(new BadPhotoError());
          const code = (error as { code?: unknown } | undefined)?.code ?? error?.http_code;
          reject(new UploadError(String(code ?? "unknown")));
        },
      )
      .end(bytes);
  });
}

/** Upload as `authenticated`: the photo opens only through a link signed by our server. */
export async function uploadPhoto(bytes: Buffer, id: string): Promise<string> {
  try {
    return await uploadOnce(bytes, id);
  } catch (error) {
    if (error instanceof BadPhotoError) throw error;
    // One more try for a dropped connection. Same id, so it can never leave two photos.
    console.warn("upload retry:", errorName(error));
    return uploadOnce(bytes, id);
  }
}

export async function deletePhoto(publicId: string) {
  await client().uploader.destroy(publicId, { type: "authenticated", invalidate: true });
}

/** The resize step also drops any hidden data, such as GPS, left in the original file. */
export function photoUrl(publicId: string, size: "full" | "thumb" = "full"): string {
  const shape =
    size === "thumb"
      ? { width: 224, height: 224, crop: "fill" }
      : { width: 1024, height: 1024, crop: "limit" };
  return client().url(publicId, {
    type: "authenticated",
    sign_url: true,
    secure: true,
    format: "jpg",
    transformation: [{ ...shape, quality: "auto" }],
  });
}
