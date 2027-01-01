import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import type { AuthenticatedUser, UserRole } from '../../common/types/authentication.types.js';
import { AuditService } from '../../core/audit/audit.service.js';
import { User, type UserDocument } from './user.schema.js';

const toAuthenticatedUser = (user: UserDocument): AuthenticatedUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
});

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    private readonly audit: AuditService,
  ) {}

  async create(input: { email: string; name: string; passwordHash: string; role?: UserRole }) {
    let user: UserDocument;
    try {
      user = await this.users.create(input);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
    await this.audit.record({ actorId: user.id, action: 'user.created', entity: 'user', entityId: user.id });
    return toAuthenticatedUser(user);
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) return null;
    const user = await this.users.findOne({ _id: id, deletedAt: null });
    return user ? toAuthenticatedUser(user) : null;
  }

  async findCredentials(email: string) {
    const user = await this.users.findOne({ email, deletedAt: null }).select('+passwordHash');
    return user ? { user: toAuthenticatedUser(user), passwordHash: user.passwordHash } : null;
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    await this.users.updateOne({ _id: id }, { $set: { passwordHash, updatedBy: id } });
    await this.audit.record({ actorId: id, action: 'user.password-changed', entity: 'user', entityId: id });
  }

  async markLoggedIn(id: string) {
    await this.users.updateOne({ _id: id }, { $set: { lastLoginAt: new Date() } }, { timestamps: false });
  }
}
