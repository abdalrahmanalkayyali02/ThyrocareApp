import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { AuthenticatedUser } from '../../common/types/authentication.types.js';
import { createUserSchema, type CreateUserDto } from '../user/dto/create-user.dto.js';
import { AuthService } from './auth.service.js';
import { changePasswordSchema, type ChangePasswordDto } from './dto/change-password.dto.js';
import { loginUserSchema, type LoginUserDto } from './dto/login-user.dto.js';
import { refreshTokenSchema, type RefreshTokenDto } from './dto/refresh-token.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('register')
  register(@Body({ schema: createUserSchema }) body: CreateUserDto) {
    return this.auth.register(body);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginUserSchema }) body: LoginUserDto) {
    return this.auth.login(body);
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: refreshTokenSchema }) body: RefreshTokenDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Body({ schema: refreshTokenSchema }) body: RefreshTokenDto) {
    return this.auth.logout(body.refreshToken);
  }

  @UseGuards(ThrottlerGuard)
  @Post('change-password')
  @HttpCode(204)
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body({ schema: changePasswordSchema }) body: ChangePasswordDto,
  ) {
    return this.auth.changePassword(user, body);
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }
}
