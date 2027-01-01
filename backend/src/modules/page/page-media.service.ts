import { BadRequestException, Injectable } from '@nestjs/common';
import { AuditService } from '../../core/audit/audit.service.js';
import { CloudinaryFileClient } from '../../integrations/cloudinary/cloudinary-file.client.js';

@Injectable()
export class PageMediaService {
  constructor(
    private readonly storage: CloudinaryFileClient,
    private readonly audit: AuditService,
  ) {}

  async upload(actorId: string, file: Express.Multer.File) {
    const uploaded = await this.storage.uploadPublicImage(file.buffer, 'website').catch((error: { http_code?: number }) => {
      if (error?.http_code === 400) throw new BadRequestException('Use a JPG, PNG or WebP image');
      throw error;
    });
    await this.audit.record({ actorId, action: 'media.uploaded', entity: 'media', entityId: uploaded.public_id });
    return { url: uploaded.secure_url };
  }
}
