import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { updateSettingSchema, type UpdateSettingDto } from './dto/update-setting.dto.js';
import { SettingService } from './setting.service.js';

@Controller()
export class SettingController {
  constructor(private readonly settings: SettingService) {}

  @Public()
  @Get('settings')
  get() {
    return this.settings.get();
  }

  @UseGuards(AdminGuard)
  @Put('admin/settings')
  update(@CurrentUser() user: AuthenticatedUser, @Body({ schema: updateSettingSchema }) body: UpdateSettingDto) {
    return this.settings.update(user.id, body);
  }
}
