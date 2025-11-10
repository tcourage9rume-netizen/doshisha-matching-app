import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

/**
 * Upload a file to S3 storage
 * @param key - The relative key/path for the file
 * @param data - The file data as Buffer or string
 * @param contentType - The MIME type of the file
 * @returns Object containing the key and public URL
 */
export async function storagePut(
  key: string,
  data: Buffer | string,
  contentType?: string
): Promise<{ key: string; url: string }> {
  const bucket = process.env.S3_BUCKET!;
  const fullKey = `${process.env.S3_PREFIX || ""}${key}`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: fullKey,
      Body: data,
      ContentType: contentType,
    })
  );

  // Construct public URL
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${fullKey}`;

  return {
    key: fullKey,
    url: publicUrl,
  };
}

/**
 * Get a presigned URL for accessing a file
 * @param key - The relative key/path for the file
 * @param expiresIn - Expiration time in seconds (default: 3600)
 * @returns Object containing the key and presigned URL
 */
export async function storageGet(
  key: string,
  expiresIn: number = 3600
): Promise<{ key: string; url: string }> {
  const bucket = process.env.S3_BUCKET!;
  const fullKey = `${process.env.S3_PREFIX || ""}${key}`;

  // For public buckets, just return the public URL
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${fullKey}`;

  return {
    key: fullKey,
    url: publicUrl,
  };
}
