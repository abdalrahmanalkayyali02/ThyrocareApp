import { Module } from '@nestjs/common';
import { CloudinaryFileClient } from './cloudinary-file.client.js';

@Module({ providers: [CloudinaryFileClient], exports: [CloudinaryFileClient] })
export class CloudinaryModule {}
