import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { RolesGuard } from './roles.guard';
import { VerifyLogin } from '../verifylogin.strategy';
import { Role } from '../../../modules/users/interfaces/user.interfaces';

const createContext = (
  accessToken?: string,
  existingUser?: Record<string, any>,
): ExecutionContext => {
  const req: Record<string, any> = {
    headers: accessToken ? { 'x-access-token': accessToken } : {},
    cookies: {},
    ...(existingUser ? { user: existingUser } : {}),
  };
  return {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as ExecutionContext;
};

describe('authorization guards', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'authorization-test-secret';
  });

  describe('VerifyLogin', () => {
    it('rejects a missing access token', async () => {
      const usersService = { findOneByid: jest.fn() };
      const guard = new VerifyLogin(usersService as any);

      await expect(guard.canActivate(createContext())).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(usersService.findOneByid).not.toHaveBeenCalled();
    });

    it('rejects a banned user with ForbiddenException', async () => {
      const token = jwt.sign(
        { id: '507f1f77bcf86cd799439011' },
        process.env.JWT_SECRET!,
      );
      const usersService = {
        findOneByid: jest.fn().mockResolvedValue({
          toObject: () => ({
            _id: '507f1f77bcf86cd799439011',
            roles: [Role.User],
            isBanned: true,
          }),
        }),
      };
      const guard = new VerifyLogin(usersService as any);

      await expect(guard.canActivate(createContext(token))).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });
  });

  describe('RolesGuard', () => {
    it('allows an admin with a valid token', async () => {
      const token = jwt.sign(
        { id: '507f1f77bcf86cd799439011' },
        process.env.JWT_SECRET!,
      );
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = {
        findOneByid: jest.fn().mockResolvedValue({
          toObject: () => ({
            roles: [Role.Admin],
            isBanned: false,
          }),
        }),
      };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(guard.canActivate(createContext(token))).resolves.toBe(true);
    });

    it('reuses request.user populated by VerifyLogin without re-querying DB', async () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = { findOneByid: jest.fn() };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(
        guard.canActivate(
          createContext(undefined, { roles: [Role.Admin], isBanned: false }),
        ),
      ).resolves.toBe(true);
      expect(userService.findOneByid).not.toHaveBeenCalled();
    });

    it('rejects a banned admin with ForbiddenException', async () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = { findOneByid: jest.fn() };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(
        guard.canActivate(
          createContext(undefined, { roles: [Role.Admin], isBanned: true }),
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('rejects a non-admin with ForbiddenException', async () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = { findOneByid: jest.fn() };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(
        guard.canActivate(
          createContext(undefined, { roles: [Role.User], isBanned: false }),
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
