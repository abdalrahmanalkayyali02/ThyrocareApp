import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { AppModule } from '../app.module.js';
import { Page } from '../modules/page/page.schema.js';
import { PAGES } from './data/pages.data.js';

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
try {
  const pages = app.get<Model<Page>>(getModelToken(Page.name), { strict: false });
  let created = 0;
  for (const page of PAGES) {
    // Insert only: never overwrite what an admin edited, never restore a deleted page.
    if (await pages.exists({ slug: page.slug })) continue;
    await pages.create(page);
    created++;
  }
  console.log(`Content seed: ${created} created, ${PAGES.length - created} already there`);
} finally {
  await app.close();
}
