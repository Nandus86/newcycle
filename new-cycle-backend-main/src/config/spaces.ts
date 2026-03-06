import { S3Client } from "@aws-sdk/client-s3";
import { env } from "./env.ts";

export const BASE_PUBLIC_URL = `https://${env.SPACES_BUCKET}.${env.SPACES_ENDPOINT}`;

export const s3 = new S3Client({
  region: env.SPACES_REGION,
  endpoint: `https://${env.SPACES_ENDPOINT}`,
  forcePathStyle: false,
  credentials: {
    accessKeyId: env.SPACES_KEY!,
    secretAccessKey: env.SPACES_SECRET!,
  },
});
