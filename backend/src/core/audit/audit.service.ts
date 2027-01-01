import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog } from './audit-log.schema.js';

export interface AuditEntry {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  /** Never put passwords, tokens or file contents here. */
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(@InjectModel(AuditLog.name) private readonly logs: Model<AuditLog>) {}

  // Awaited by callers: serverless may freeze the instance after the response.
  async record(entry: AuditEntry): Promise<void> {
    await this.logs.create(entry);
  }
}
