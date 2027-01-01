import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthenticationModule } from '@nestjs/authentication';
import type { Env } from '../config/env.schema.js';
import {
  RefreshToken,
  RefreshTokenSchema,
  RevokedTokenFamily,
  RevokedTokenFamilySchema,
} from './refresh-token.schema.js';
import { MongoRefreshTokenStore } from './refresh-token.store.js';

@Module({
  imports: [
    // Global guard: every route needs a token unless marked @Public().
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        accessToken: { key: config.get('JWT_SECRET', { infer: true }), ttl: '1d' },
        refreshToken: { ttl: '30d', absoluteTtl: '30d' },
      }),
    }),
    MongooseModule.forFeature([
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: RevokedTokenFamily.name, schema: RevokedTokenFamilySchema },
    ]),
  ],
  providers: [MongoRefreshTokenStore],
})
export class AuthCoreModule {}
