import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import type { UserRole } from '../../common/types/authentication.types.js';
import { AuditedDocument } from '../../core/database/audited.schema.js';

@Schema({ collection: 'users', timestamps: true, optimisticConcurrency: true })
export class User extends AuditedDocument {
  @Prop({ type: String, required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  @Prop({ type: String, enum: ['user', 'admin'], default: 'user' })
  role: UserRole;

  @Prop({ type: Date, default: null })
  lastLoginAt: Date | null;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
// Unique among live users only, so a soft-deleted email can register again.
UserSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
