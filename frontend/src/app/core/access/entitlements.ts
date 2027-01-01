import type { CurrentUser } from '../auth/auth.service';
import type { Feature } from './features';

export const ENTITLEMENTS: Record<CurrentUser['role'], readonly Feature[]> = {
  user: ['files'],
  admin: ['files', 'user-admin'],
};
