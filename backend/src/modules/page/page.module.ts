import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CloudinaryModule } from '../../integrations/cloudinary/cloudinary.module.js';
import { PageAdminController } from './page-admin.controller.js';
import { PageMediaService } from './page-media.service.js';
import { PageController } from './page.controller.js';
import { Page, PageSchema } from './page.schema.js';
import { PageService } from './page.service.js';

@Module({
  imports: [CloudinaryModule, MongooseModule.forFeature([{ name: Page.name, schema: PageSchema }])],
  controllers: [PageController, PageAdminController],
  providers: [PageService, PageMediaService],
  exports: [PageService],
})
export class PageModule {}
