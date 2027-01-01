import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CloudinaryModule } from '../../integrations/cloudinary/cloudinary.module.js';
import { FileController } from './file.controller.js';
import { StoredFile, StoredFileSchema } from './file.schema.js';
import { FileService } from './file.service.js';

@Module({
  imports: [
    CloudinaryModule,
    MongooseModule.forFeature([{ name: StoredFile.name, schema: StoredFileSchema }]),
  ],
  controllers: [FileController],
  providers: [FileService],
})
export class FileModule {}
