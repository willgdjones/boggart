import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'node:crypto';

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME;
const publicUrlBase = process.env.R2_PUBLIC_URL; // e.g. https://pub-xxx.r2.dev or https://media.boggart.ai

let client: S3Client | undefined;

function getClient(): S3Client | undefined {
  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) return undefined;
  if (!client) {
    client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  return client;
}

export function isR2Configured(): boolean {
  return !!(accountId && accessKeyId && secretAccessKey && bucketName);
}

export async function uploadToR2(
  data: Buffer,
  contentType: string,
  extension: string,
): Promise<string> {
  const s3 = getClient();
  if (!s3 || !bucketName) throw new Error('R2 not configured');

  const key = `${crypto.randomUUID()}.${extension}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: data,
      ContentType: contentType,
    }),
  );

  if (publicUrlBase) {
    return `${publicUrlBase}/${key}`;
  }
  return `https://${bucketName}.${accountId}.r2.cloudflarestorage.com/${key}`;
}
