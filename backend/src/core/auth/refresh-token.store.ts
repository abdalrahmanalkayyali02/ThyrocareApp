import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { Model } from 'mongoose';
import { RefreshToken, RevokedTokenFamily } from './refresh-token.schema.js';

@Injectable()
export class MongoRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectModel(RefreshToken.name) private readonly tokens: Model<RefreshToken>,
    @InjectModel(RevokedTokenFamily.name) private readonly revoked: Model<RevokedTokenFamily>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const found = await this.tokens.findById(id).lean();
    if (!found) return undefined;
    const { _id, ...rest } = found;
    return { id: _id, ...rest };
  }

  async saveRefreshToken({ id, ...record }: RefreshTokenRecord): Promise<void> {
    await this.tokens.create({ _id: id, ...record });
  }

  // One conditional write: this is what detects a stolen, replayed token.
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const result = await this.tokens.updateOne(
      { _id: id, usedAt: { $exists: false } },
      { $set: { usedAt: at } },
    );
    return result.modifiedCount === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    const token = await this.tokens.findOne({ familyId }).lean();
    if (!token) return;
    await this.revoked.updateOne(
      { _id: familyId },
      { $set: { expiresAt: token.familyExpiresAt } },
      { upsert: true },
    );
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return (await this.revoked.exists({ _id: familyId })) !== null;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const families = await this.tokens.distinct('familyId', { userId });
    await Promise.all(families.map((id) => this.revokeRefreshTokenFamily(String(id))));
  }
}
