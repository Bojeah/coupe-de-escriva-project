import * as bcrypt from 'bcrypt';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';
import { HttpException } from '@nestjs/common';
import { UserService } from './users.service';
import { migrateGooglePasswords } from '@/scripts/migrate-google-passwords';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Google Auth Hardening & Migration', () => {
  const clientId = 'test-google-client-id.apps.googleusercontent.com';
  const jwtSecret = 'test-jwt-secret';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const makeService = (userModelOverrides: Record<string, any> = {}) => {
    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'GOOGLE_CLIENT_ID') return clientId;
        if (key === 'JWT_SECRET') return jwtSecret;
        if (key === 'JWT_TIME') return '1h';
        return undefined;
      }),
    };

    const userModel = {
      findOne: jest
        .fn()
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
      findOneAndUpdate: jest.fn(),
      ...userModelOverrides,
    };

    return {
      service: new UserService(
        {} as any,
        configService as any,
        userModel as any,
        {} as any,
        {} as any,
      ),
      userModel,
    };
  };

  it('rejects local login when user has no password (Google-only account)', async () => {
    const { service } = makeService();
    const result = await service.login(
      { email: 'g@example.com', password: 'GeneralPassword123' },
      { _id: '507f1f77bcf86cd799439011', email: 'g@example.com' } as any,
    );
    expect(result).toEqual({ msg: 'Invalid credentials', status: false });
  });

  it('rejects Google login when tokeninfo aud does not match GOOGLE_CLIENT_ID', async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { aud: 'wrong-client-id', email_verified: true },
    });
    const { service } = makeService();

    await expect(service.loginWithGoogle('fake-token')).rejects.toBeInstanceOf(
      HttpException,
    );
  });

  it('rejects Google login when email is not verified', async () => {
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { aud: clientId, email_verified: false },
      })
      .mockResolvedValueOnce({
        data: { email: 'user@example.com', verified_email: false },
      });
    const { service } = makeService();

    await expect(service.loginWithGoogle('fake-token')).rejects.toBeInstanceOf(
      HttpException,
    );
  });

  it('creates a new passwordless Google user and issues a JWT', async () => {
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { aud: clientId, email_verified: true },
      })
      .mockResolvedValueOnce({
        data: {
          id: 'google-123',
          email: 'newgoogle@example.com',
          given_name: 'Ada',
          family_name: 'Lovelace',
          picture: 'https://example.com/p.png',
          verified_email: true,
        },
      });

    let savedDoc: any;
    const MockUserModel: any = jest.fn().mockImplementation((doc) => {
      savedDoc = {
        ...doc,
        _id: '507f1f77bcf86cd799439011',
        save: jest.fn().mockImplementation(async () => ({
          ...savedDoc,
          toObject: () => ({ ...savedDoc }),
        })),
      };
      return savedDoc;
    });
    MockUserModel.findOne = jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    const { service } = makeService(MockUserModel);
    // Re-instantiate with callable constructor mock
    const serviceWithCtor = new UserService(
      {} as any,
      {
        get: (k: string) =>
          k === 'GOOGLE_CLIENT_ID'
            ? clientId
            : k === 'JWT_SECRET'
              ? jwtSecret
              : '1h',
      } as any,
      MockUserModel,
      {} as any,
      {} as any,
    );
    void service;

    const result = await serviceWithCtor.loginWithGoogle('valid-access-token');

    expect(MockUserModel).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'newgoogle@example.com',
        isVerified: true,
        authProvider: 'google',
        googleId: 'google-123',
      }),
    );
    expect(MockUserModel.mock.calls[0][0].password).toBeUndefined();
    expect(result.isAuthenticated).toBe(true);
    expect(jwt.verify(result.token, jwtSecret)).toMatchObject({
      id: '507f1f77bcf86cd799439011',
    });
  });

  it('clears password when linking Google to an existing unverified local account', async () => {
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { aud: clientId, email_verified: true },
      })
      .mockResolvedValueOnce({
        data: {
          id: 'google-456',
          email: 'unverified@example.com',
          verified_email: true,
        },
      });

    const updatedUser = {
      _id: '507f1f77bcf86cd799439022',
      email: 'unverified@example.com',
      isVerified: true,
      authProvider: 'google',
      toObject: () => ({
        _id: '507f1f77bcf86cd799439022',
        email: 'unverified@example.com',
        isVerified: true,
        authProvider: 'google',
      }),
    };

    const findOneAndUpdateExec = jest.fn().mockResolvedValue(updatedUser);
    const { service, userModel } = makeService({
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: '507f1f77bcf86cd799439022',
          email: 'unverified@example.com',
          password: 'pre-registered-attacker-hash',
          isVerified: false,
        }),
      }),
      findOneAndUpdate: jest
        .fn()
        .mockReturnValue({ exec: findOneAndUpdateExec }),
    });

    const result = await service.loginWithGoogle('valid-access-token');

    expect(userModel.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: '507f1f77bcf86cd799439022' },
      {
        $unset: { password: '' },
        $set: {
          isVerified: true,
          authProvider: 'google',
          googleId: 'google-456',
        },
      },
      { new: true },
    );
    expect(result.isAuthenticated).toBe(true);
  });

  it('migrateGooglePasswords supports dry-run and apply modes', async () => {
    const legacyHash = await bcrypt.hash('GeneralPassword123', 4);
    const normalHash = await bcrypt.hash('UniqueUserPass!99', 4);

    const execSelect = jest.fn().mockResolvedValue([
      { _id: 'u1', password: legacyHash, roles: ['user'] },
      { _id: 'u2', password: normalHash, roles: ['user'] },
    ]);
    const updateExec = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const mockModel = {
      find: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({ exec: execSelect }),
      }),
      updateOne: jest.fn().mockReturnValue({ exec: updateExec }),
    };

    const dryResult = await migrateGooglePasswords(mockModel as any, {
      dryRun: true,
    });
    expect(dryResult).toEqual({
      dryRun: true,
      scanned: 2,
      matched: 1,
      updated: 0,
      matchedUserIds: ['u1'],
    });
    expect(mockModel.updateOne).not.toHaveBeenCalled();

    const applyResult = await migrateGooglePasswords(mockModel as any, {
      dryRun: false,
    });
    expect(applyResult).toEqual({
      dryRun: false,
      scanned: 2,
      matched: 1,
      updated: 1,
      matchedUserIds: ['u1'],
    });
    expect(mockModel.updateOne).toHaveBeenCalledTimes(1);
    expect(mockModel.updateOne).toHaveBeenCalledWith(
      { _id: 'u1' },
      { $unset: { password: '' }, $set: { authProvider: 'google' } },
    );
  });
});
