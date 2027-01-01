import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import type { Env } from '../../core/config/env.schema.js';

@Injectable()
export class CloudinaryFileClient {
  private readonly configured: boolean;

  constructor(config: ConfigService<Env, true>) {
    const url = config.get('CLOUDINARY_URL', { infer: true });
    this.configured = Boolean(url);
    if (!url) return;
    const { hostname, username, password } = new URL(url);
    cloudinary.config({ cloud_name: hostname, api_key: username, api_secret: password, secure: true });
  }

  // type 'authenticated': no public URL, medical files stay private.
  upload(content: Buffer, folder: string): Promise<UploadApiResponse> {
    this.assertConfigured();
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder, resource_type: 'image', type: 'authenticated', allowed_formats: ['jpg', 'png', 'webp', 'pdf'] },
          (error, result) => (result ? resolve(result) : reject(error)),
        )
        .end(content);
    });
  }

  // Website pictures: public by design. Never use for patient files.
  uploadPublicImage(content: Buffer, folder: string): Promise<UploadApiResponse> {
    this.assertConfigured();
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder, resource_type: 'image', allowed_formats: ['jpg', 'png', 'webp'] },
          (error, result) => (result ? resolve(result) : reject(error)),
        )
        .end(content);
    });
  }

  temporaryUrl(publicId: string, format: string): string {
    this.assertConfigured();
    return cloudinary.utils.private_download_url(publicId, format, {
      resource_type: 'image',
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + 300,
    });
  }

  private assertConfigured() {
    if (!this.configured) throw new ServiceUnavailableException('File storage is not configured');
  }
}
