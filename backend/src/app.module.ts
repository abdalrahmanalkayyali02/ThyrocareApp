import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { AuditModule } from './core/audit/audit.module.js';
import { AuthCoreModule } from './core/auth/auth-core.module.js';
import { validateEnv } from './core/config/env.schema.js';
import { DatabaseModule } from './core/database/database.module.js';
import { RefreshTokenReusedListener } from './events/refresh-token-reused/refresh-token-reused.listener.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { FileModule } from './modules/file/file.module.js';
import { PageModule } from './modules/page/page.module.js';
import { SettingModule } from './modules/setting/setting.module.js';
import { HealthModule } from './modules/health/health.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // First: loads and validates .env before the rest reads it.
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    DatabaseModule,
    AuditModule,
    AuthCoreModule,
    AuthModule,
    FileModule,
    PageModule,
    SettingModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_PIPE, useFactory: () => new StandardSchemaValidationPipe() },
    RefreshTokenReusedListener,
  ],
})
export class AppModule {}
