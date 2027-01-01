import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { createPageSchema, type CreatePageDto } from './dto/create-page.dto.js';
import { updatePageSchema, type UpdatePageDto } from './dto/update-page.dto.js';
import { PageMediaService } from './page-media.service.js';
import { PageService } from './page.service.js';

const MAX_BYTES = 4 * 1024 * 1024;

@UseGuards(AdminGuard)
@Controller('admin')
export class PageAdminController {
  constructor(
    private readonly pages: PageService,
    private readonly media: PageMediaService,
  ) {}

  @Get('pages')
  findAll() {
    return this.pages.findAll();
  }

  @Get('pages/:id')
  findOne(@Param('id') id: string) {
    return this.pages.findById(id);
  }

  @Post('pages')
  create(@CurrentUser() user: AuthenticatedUser, @Body({ schema: createPageSchema }) body: CreatePageDto) {
    return this.pages.create(user.id, body);
  }

  @Put('pages/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body({ schema: updatePageSchema }) body: UpdatePageDto,
  ) {
    return this.pages.update(user.id, id, body);
  }

  @Delete('pages/:id')
  @HttpCode(204)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.pages.remove(user.id, id);
  }

  @Post('media')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES, files: 1 } }))
  upload(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Field "file" is required');
    return this.media.upload(user.id, file);
  }
}
