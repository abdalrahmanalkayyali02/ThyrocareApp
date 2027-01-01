import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes } from 'mongoose';

@Schema({ collection: 'refresh_tokens', versionKey: false })
export class RefreshToken {
  /** SHA-256 of the token; the token itself is never stored. */
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: String, required: true, index: true })
  familyId: string;

  @Prop({ type: String, required: true, index: true })
  userId: string;

  @Prop({ type: Date, required: true })
  createdAt: Date;

  @Prop({ type: Date, required: true })
  expiresAt: Date;

  @Prop({ type: Date, required: true })
  familyExpiresAt: Date;

  @Prop({ type: Date })
  usedAt?: Date;

  @Prop({ type: SchemaTypes.Mixed })
  claims?: Record<string, unknown>;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);
RefreshTokenSchema.index({ familyExpiresAt: 1 }, { expireAfterSeconds: 0 });

@Schema({ collection: 'revoked_token_families', versionKey: false })
export class RevokedTokenFamily {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: Date, required: true })
  expiresAt: Date;
}

export const RevokedTokenFamilySchema = SchemaFactory.createForClass(RevokedTokenFamily);
RevokedTokenFamilySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
