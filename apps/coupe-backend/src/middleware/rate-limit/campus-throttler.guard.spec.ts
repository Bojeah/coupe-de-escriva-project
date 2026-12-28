import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ThrottlerException, ThrottlerStorageService } from '@nestjs/throttler';
import {
  buildEmailIpTracker,
  CampusAwareThrottlerGuard,
} from './campus-throttler.guard';
import { AUTH_RATE_LIMIT_KEY } from './auth-throttle.decorator';

const makeContext = (
  ip: string,
  email?: string,
  isAuth = true,
): { context: ExecutionContext; reflector: Reflector } => {
  const req = { ip, body: email ? { email } : {}, headers: {} };
  const res = { header: jest.fn() };
  const context = {
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;

  const reflector = {
    getAllAndOverride: jest.fn((key: string) =>
      key === AUTH_RATE_LIMIT_KEY ? isAuth : false,
    ),
  } as unknown as Reflector;

  return { context, reflector };
};

describe('CampusAwareThrottlerGuard', () => {
  it('buildEmailIpTracker normalizes email and pairs it with IP', () => {
    expect(
      buildEmailIpTracker({
        ip: '10.0.0.1',
        body: { email: ' Student@PAU.edu.ng ' },
      }),
    ).toBe('10.0.0.1:student@pau.edu.ng');

    expect(buildEmailIpTracker({ ip: '10.0.0.1', body: {} })).toBe('10.0.0.1');
  });

  it('throttles repeated auth attempts for the same email+IP without blocking another student on the same campus IP', async () => {
    const storage = new ThrottlerStorageService();
    const { reflector } = makeContext('192.0.2.10', 'a@pau.edu.ng', true);
    const guard = new CampusAwareThrottlerGuard(
      [
        { name: 'default', ttl: 60000, limit: 100 },
        { name: 'auth', ttl: 900000, limit: 2 },
      ],
      storage,
      reflector,
    );
    await guard.onModuleInit();

    const ctxA = makeContext('192.0.2.10', 'a@pau.edu.ng', true).context;
    await expect(guard.canActivate(ctxA)).resolves.toBe(true);
    await expect(guard.canActivate(ctxA)).resolves.toBe(true);
    await expect(guard.canActivate(ctxA)).rejects.toBeInstanceOf(
      ThrottlerException,
    );

    // Different student on the same campus IP is still allowed
    const ctxB = makeContext('192.0.2.10', 'b@pau.edu.ng', true).context;
    await expect(guard.canActivate(ctxB)).resolves.toBe(true);
    await storage.onApplicationShutdown();
  });

  it('skips the auth throttler on non-auth routes', async () => {
    const storage = new ThrottlerStorageService();
    const { reflector } = makeContext('192.0.2.10', 'a@pau.edu.ng', false);
    const guard = new CampusAwareThrottlerGuard(
      [
        { name: 'default', ttl: 60000, limit: 5 },
        { name: 'auth', ttl: 900000, limit: 1 },
      ],
      storage,
      reflector,
    );
    await guard.onModuleInit();

    const ctx = makeContext('192.0.2.10', 'a@pau.edu.ng', false).context;
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    await storage.onApplicationShutdown();
  });
});
