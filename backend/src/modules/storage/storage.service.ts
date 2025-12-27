import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient: Minio.Client;
  private bucketName: string;
  private publicEndpoint: string;
  private publicPort: number;

  constructor(private readonly configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.configService.get('MINIO_PORT', '9000')),
      useSSL: false,
      accessKey: this.configService.get('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get('MINIO_SECRET_KEY', 'minioadmin123'),
    });
    this.bucketName = this.configService.get('MINIO_BUCKET', 'documents');
    this.publicEndpoint = this.configService.get('MINIO_PUBLIC_ENDPOINT', 'localhost');
    this.publicPort = parseInt(this.configService.get('MINIO_PUBLIC_PORT', '9000'));
  }

  async onModuleInit() {
    await this.ensureBucket();
  }

  private async ensureBucket() {
    try {
      const exists = await this.minioClient.bucketExists(this.bucketName);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucketName);
        console.log(`Bucket '${this.bucketName}' created successfully`);
      }
    } catch (error) {
      console.error('Error ensuring bucket exists:', error);
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const extension = file.originalname.split('.').pop();
    const objectName = `${uuidv4()}.${extension}`;

    await this.minioClient.putObject(
      this.bucketName,
      objectName,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype },
    );

    return objectName;
  }

  async getPresignedUrl(objectName: string): Promise<string> {
    // URL valid for 1 hour
    const url = await this.minioClient.presignedGetObject(this.bucketName, objectName, 3600);

    // Replace internal endpoint with public endpoint for browser access
    const internalEndpoint = this.configService.get('MINIO_ENDPOINT', 'localhost');
    const internalPort = this.configService.get('MINIO_PORT', '9000');
    return url.replace(
      `http://${internalEndpoint}:${internalPort}`,
      `http://${this.publicEndpoint}:${this.publicPort}`
    );
  }

  async getFileStream(objectName: string): Promise<Readable> {
    return this.minioClient.getObject(this.bucketName, objectName);
  }

  async deleteFile(objectName: string): Promise<void> {
    await this.minioClient.removeObject(this.bucketName, objectName);
  }
}
