import { SetMetadata } from '@nestjs/common';

export const AUTH_RATE_LIMIT_KEY = 'authRateLimit';
export const AuthRateLimit = () => SetMetadata(AUTH_RATE_LIMIT_KEY, true);
