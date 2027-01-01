import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';
import { AuditedDocument } from '../../core/database/audited.schema.js';

@Schema({ collection: 'files', timestamps: true })
export class StoredFile extends AuditedDocument {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ type: String, required: true })
  publicId: string;

  @Prop({ type: String, required: true })
  format: string;

  @Prop({ type: Number, required: true })
  bytes: number;

  @Prop({ type: String, required: true })
  originalName: string;
}

export const StoredFileSchema = SchemaFactory.createForClass(StoredFile);
StoredFileSchema.index({ ownerId: 1, deletedAt: 1, createdAt: -1 });
