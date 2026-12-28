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

const createContext = (accessToken?: string): ExecutionContext =>
  ({
    switchToHttp: () => ({
      getRequest: () => ({
        headers: accessToken ? { 'x-access-token': accessToken } : {},
        cookies: {},
      }),
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  }) as ExecutionContext;

describe('authorization guards', () => {
  describe('VerifyLogin', () => {
    it('rejects a missing access token', async () => {
      const usersService = { findOneByid: jest.fn() };
      const guard = new VerifyLogin(usersService as any);

      await expect(guard.canActivate(createContext())).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(usersService.findOneByid).not.toHaveBeenCalled();
    });

    it('rejects an invalid access token', async () => {
      const usersService = { findOneByid: jest.fn() };
      const guard = new VerifyLogin(usersService as any);

      await expect(
        guard.canActivate(createContext('invalid-token')),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(usersService.findOneByid).not.toHaveBeenCalled();
    });
  });

  describe('RolesGuard', () => {
    it('rejects a missing access token', async () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = { findOneByid: jest.fn() };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(guard.canActivate(createContext())).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('allows an admin with a valid token', async () => {
      process.env.JWT_SECRET = 'authorization-test-secret';
      const token = jwt.sign(
        { id: '507f1f77bcf86cd799439011' },
        process.env.JWT_SECRET,
      );
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = {
        findOneByid: jest.fn().mockResolvedValue({
          toObject: () => ({
            roles: [Role.Admin],
            password: 'hidden',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        }),
      };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(guard.canActivate(createContext(token))).resolves.toBe(true);
    });

    it('rejects a non-admin with a valid token', async () => {
      process.env.JWT_SECRET = 'authorization-test-secret';
      const token = jwt.sign(
        { id: '507f1f77bcf86cd799439011' },
        process.env.JWT_SECRET,
      );
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([Role.Admin]),
      } as unknown as Reflector;
      const userService = {
        findOneByid: jest.fn().mockResolvedValue({
          toObject: () => ({
            roles: [Role.User],
            password: 'hidden',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        }),
      };
      const guard = new RolesGuard(reflector, userService as any);

      await expect(
        guard.canActivate(createContext(token)),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
