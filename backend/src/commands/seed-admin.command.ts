import { NestFactory } from '@nestjs/core';
import { PasswordHasher } from '@nestjs/authentication';
import { AppModule } from '../app.module.js';
import { UserService } from '../modules/user/user.service.js';

// Local development credentials. Change the password on any shared or deployed database.
const ADMIN = { email: 'admin@admin.com', name: 'Admin', password: 'admin' };

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
try {
  const users = app.get(UserService, { strict: false });
  if (await users.findCredentials(ADMIN.email)) {
    console.log(`${ADMIN.email} already exists, left unchanged`);
  } else {
    const passwordHash = await app.get(PasswordHasher, { strict: false }).hash(ADMIN.password);
    await users.create({ email: ADMIN.email, name: ADMIN.name, passwordHash, role: 'admin' });
    console.log(`Created admin ${ADMIN.email}`);
  }
} finally {
  await app.close();
}
