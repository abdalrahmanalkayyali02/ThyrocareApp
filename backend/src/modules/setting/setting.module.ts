import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SettingController } from './setting.controller.js';
import { Setting, SettingSchema } from './setting.schema.js';
import { SettingService } from './setting.service.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Setting.name, schema: SettingSchema }])],
  controllers: [SettingController],
  providers: [SettingService],
})
export class SettingModule {}
