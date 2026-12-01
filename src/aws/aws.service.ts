import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class AwsService {
  private region = process.env.region_bucket ?? "us-east-2";
  private bucket = process.env.name_bucket ?? "chihuahuenos-identificaciones";
  private s3 = new S3Client({
    region: this.region,
    credentials: {
      accessKeyId: process.env.accesskey_bucket!,
      secretAccessKey: process.env.secretkey_bucket!,
    },
  });

  async uploadFile(file: Express.Multer.File) {
    const key = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    const url = `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
    const command = new PutObjectCommand({
      Key: key,
      Body: file.buffer,
      Bucket: this.bucket,
      ContentType: file.mimetype,
    });
    await this.s3.send(command);
    return url;
  }
}
