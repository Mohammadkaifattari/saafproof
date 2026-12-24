import { v2 as cloudinary } from "cloudinary";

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
export function looksLikeJpeg(bytes: Buffer): boolean {
  return bytes.length > 100 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export class BadPhotoError extends Error {
  name = "BadPhotoError";
}

/** Upload as `authenticated`: the photo opens only through a link signed by our server. */
export async function uploadPhoto(bytes: Buffer, id: string): Promise<string> {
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
          timeout: 30_000,
        },
        (error, result) => {
          if (result) return resolve(result.public_id);
          if (error?.http_code === 400) return reject(new BadPhotoError());
          reject(new Error("Photo upload failed"));
        },
      )
      .end(bytes);
  });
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
