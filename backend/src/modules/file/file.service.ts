import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { AuditService } from '../../core/audit/audit.service.js';
import { CloudinaryFileClient } from '../../integrations/cloudinary/cloudinary-file.client.js';
import { StoredFile } from './file.schema.js';

@Injectable()
export class FileService {
  constructor(
    @InjectModel(StoredFile.name) private readonly files: Model<StoredFile>,
    private readonly storage: CloudinaryFileClient,
    private readonly audit: AuditService,
  ) {}

  async upload(userId: string, file: Express.Multer.File) {
    const uploaded = await this.storage.upload(file.buffer, `users/${userId}`).catch((error: { http_code?: number }) => {
      if (error?.http_code === 400) throw new BadRequestException('Unsupported or broken file');
      throw error;
    });
    const saved = await this.files.create({
      ownerId: userId,
      publicId: uploaded.public_id,
      format: uploaded.format,
      bytes: uploaded.bytes,
      originalName: file.originalname,
      createdBy: userId,
      updatedBy: userId,
    });
    await this.audit.record({ actorId: userId, action: 'file.uploaded', entity: 'file', entityId: saved.id });
    return { id: saved.id, originalName: saved.originalName, bytes: saved.bytes, createdAt: saved.createdAt };
  }

  async getDownloadUrl(userId: string, id: string) {
    const file = isValidObjectId(id)
      ? await this.files.findOne({ _id: id, ownerId: userId, deletedAt: null })
      : null;
    if (!file) throw new NotFoundException('File not found');
    await this.audit.record({ actorId: userId, action: 'file.accessed', entity: 'file', entityId: id });
    return { url: this.storage.temporaryUrl(file.publicId, file.format) };
  }

  // Soft delete: the stored object is kept for the audit trail.
  async remove(userId: string, id: string) {
    const result = isValidObjectId(id)
      ? await this.files.updateOne(
          { _id: id, ownerId: userId, deletedAt: null },
          { $set: { deletedAt: new Date(), deletedBy: userId, updatedBy: userId } },
        )
      : null;
    if (!result?.modifiedCount) throw new NotFoundException('File not found');
    await this.audit.record({ actorId: userId, action: 'file.deleted', entity: 'file', entityId: id });
  }
}
