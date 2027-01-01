import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../../core/audit/audit.service.js';
import type { UpdateSettingDto } from './dto/update-setting.dto.js';
import { DEFAULT_SETTINGS } from './setting.defaults.js';
import { Setting } from './setting.schema.js';

const KEY = 'site';
type Values = typeof DEFAULT_SETTINGS;

const toResponse = (found: (Partial<Values> & { __v?: number }) | null) => ({
  ...(Object.fromEntries(
    Object.entries(DEFAULT_SETTINGS).map(([name, fallback]) => [name, found?.[name as keyof Values] ?? fallback]),
  ) as Values),
  version: found?.__v ?? 0,
});

@Injectable()
export class SettingService {
  constructor(
    @InjectModel(Setting.name) private readonly settings: Model<Setting>,
    private readonly audit: AuditService,
  ) {}

  async get() {
    return toResponse(await this.settings.findOne({ key: KEY }).lean());
  }

  async update(actorId: string, { version, ...input }: UpdateSettingDto) {
    const previous = await this.get();
    const updated = await this.settings
      .findOneAndUpdate(
        { key: KEY, __v: version },
        { $set: { ...input, updatedBy: actorId }, $setOnInsert: { createdBy: actorId }, $inc: { __v: 1 } },
        { returnDocument: 'after', upsert: version === 0 },
      )
      .lean()
      .catch((error: { code?: number }) => {
        if (error.code === 11000) return null;
        throw error;
      });
    if (!updated) throw new ConflictException('Settings were changed by someone else. Reload and try again.');
    await this.audit.record({
      actorId,
      action: 'settings.updated',
      entity: 'setting',
      entityId: KEY,
      metadata: { previous },
    });
    return toResponse(updated);
  }
}
