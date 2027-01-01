import type { CurrentUser } from '../auth/auth.service';
import { ENTITLEMENTS } from './entitlements';
import type { Feature } from './features';

export const can = (user: CurrentUser | null, feature: Feature): boolean =>
  user !== null && ENTITLEMENTS[user.role].includes(feature);
