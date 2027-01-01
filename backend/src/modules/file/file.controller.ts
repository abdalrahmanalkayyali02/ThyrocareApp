import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@nestjs/authentication';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { FileService } from './file.service.js';

// Serverless hosts cap request bodies around 4.5 MB.
const MAX_BYTES = 4 * 1024 * 1024;

@UseGuards(AdminGuard)
@Controller('files')
export class FileController {
  constructor(private readonly files: FileService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES, files: 1 } }))
  upload(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Field "file" is required');
    return this.files.upload(user.id, file);
  }

  @Get(':id/url')
  getUrl(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.files.getDownloadUrl(user.id, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.files.remove(user.id, id);
  }
}
