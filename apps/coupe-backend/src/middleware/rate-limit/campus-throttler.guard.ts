import { ExecutionContext, Injectable } from '@nestjs/common';
import {
  ThrottlerGenerateKeyFunction,
  ThrottlerGetTrackerFunction,
  ThrottlerGuard,
  ThrottlerOptions,
} from '@nestjs/throttler';
import { AUTH_RATE_LIMIT_KEY } from './auth-throttle.decorator';

export function buildEmailIpTracker(req: Record<string, any>): string {
  const ip =
    req.ip ||
    (Array.isArray(req.ips) && req.ips[0]) ||
    req.socket?.remoteAddress ||
    'unknown';
  const rawEmail = req.body?.email;
  const email =
    typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  return email ? `${ip}:${email}` : ip;
}

@Injectable()
export class CampusAwareThrottlerGuard extends ThrottlerGuard {
  protected async handleRequest(
    context: ExecutionContext,
    limit: number,
    ttl: number,
    throttler: ThrottlerOptions,
    getTracker: ThrottlerGetTrackerFunction,
    generateKey: ThrottlerGenerateKeyFunction,
  ): Promise<boolean> {
    if (throttler.name === 'auth') {
      const isAuthRoute = this.reflector.getAllAndOverride<boolean>(
        AUTH_RATE_LIMIT_KEY,
        [context.getHandler(), context.getClass()],
      );
      if (!isAuthRoute) {
        return true;
      }

      return super.handleRequest(
        context,
        limit,
        ttl,
        throttler,
        async (req) => buildEmailIpTracker(req),
        generateKey,
      );
    }

    return super.handleRequest(
      context,
      limit,
      ttl,
      throttler,
      getTracker,
      generateKey,
    );
  }
}
