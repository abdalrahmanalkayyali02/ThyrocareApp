import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';

/** GET / : keep-alive target. No DB call, no auth. */
@Controller()
export class HealthController {
  @Public()
  @Get()
  getHello(): string {
    return 'Hello World!';
  }
}
