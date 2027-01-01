import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { AuthenticationEvents } from '@nestjs/authentication';

/** A replayed refresh token means it was probably stolen. */
@Injectable()
export class RefreshTokenReusedListener implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RefreshTokenReusedListener.name);
  private subscription?: { unsubscribe(): void };

  constructor(private readonly events: AuthenticationEvents) {}

  onModuleInit() {
    this.subscription = this.events.events$.subscribe((event) => {
      if (event.type === 'refresh-token-reused') this.logger.warn('Refresh token reuse detected');
    });
  }

  onModuleDestroy() {
    this.subscription?.unsubscribe();
  }
}
