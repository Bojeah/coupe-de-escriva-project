import * as crypto from 'crypto';
import { UserService } from './users.service';

describe('CSPRNG Reset & Verification Tokens', () => {
  const userId = '507f1f77bcf86cd799439011';

  it('stores SHA-256 hashed reset token and emails raw 64-char hex token', async () => {
    const sendForgotPasswordEmail = jest.fn().mockResolvedValue(undefined);
    const save = jest.fn().mockResolvedValue(undefined);
    const MockRecoverModel: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      save,
    }));
    MockRecoverModel.findOne = jest.fn().mockResolvedValue(null);

    const service = new UserService(
      { sendForgotPasswordEmail } as any,
      {} as any,
      {} as any,
      {} as any,
      MockRecoverModel,
    );

    const res = await service.createForgotPasswordCode({
      id: userId,
      email: 'student@example.com',
    } as any);

    expect(res.status).toBe(200);
    expect(sendForgotPasswordEmail).toHaveBeenCalledTimes(1);
    const [, rawToken] = sendForgotPasswordEmail.mock.calls[0];
    expect(rawToken).toMatch(/^[0-9a-f]{64}$/);

    const expectedHash = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');
    expect(MockRecoverModel).toHaveBeenCalledWith(
      expect.objectContaining({
        code: expectedHash,
      }),
    );
  });

  it('hashes incoming code, checks expiry, and deletes token on password update', async () => {
    const rawCode = 'a'.repeat(64);
    const hashedCode = crypto
      .createHash('sha256')
      .update(rawCode)
      .digest('hex');

    const deleteExec = jest.fn().mockResolvedValue({ deletedCount: 1 });
    const passwordRecoverModel = {
      findOne: jest.fn().mockResolvedValue({
        _id: 'rec-1',
        code: hashedCode,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      }),
      deleteOne: jest.fn().mockReturnValue({ exec: deleteExec }),
    };
    const userUpdateExec = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const userModel = {
      updateOne: jest.fn().mockReturnValue({ exec: userUpdateExec }),
    };

    const service = new UserService(
      {} as any,
      {} as any,
      userModel as any,
      {} as any,
      passwordRecoverModel as any,
    );

    const result = await service.updateUserPassword({
      id: userId,
      code: rawCode,
      password: 'NewStrongPassword1!',
      cpassword: 'NewStrongPassword1!',
    });

    expect(result.statusCode).toBe(200);
    expect(passwordRecoverModel.findOne).toHaveBeenCalledWith({
      code: hashedCode,
      user: expect.anything(),
    });
    expect(passwordRecoverModel.deleteOne).toHaveBeenCalledWith({
      _id: 'rec-1',
    });
  });

  it('rejects expired reset tokens and deletes them', async () => {
    const rawCode = 'b'.repeat(64);
    const deleteExec = jest.fn().mockResolvedValue({ deletedCount: 1 });
    const passwordRecoverModel = {
      findOne: jest.fn().mockResolvedValue({
        _id: 'rec-expired',
        expiresAt: new Date(Date.now() - 1000),
      }),
      deleteOne: jest.fn().mockReturnValue({ exec: deleteExec }),
    };

    const service = new UserService(
      {} as any,
      {} as any,
      { updateOne: jest.fn() } as any,
      {} as any,
      passwordRecoverModel as any,
    );

    const result = await service.updateUserPassword({
      id: userId,
      code: rawCode,
      password: 'NewStrongPassword1!',
      cpassword: 'NewStrongPassword1!',
    });

    expect(result.statusCode).toBe(403);
    expect(passwordRecoverModel.deleteOne).toHaveBeenCalledWith({
      _id: 'rec-expired',
    });
  });

  it('generates random passwords of exact requested length using CSPRNG', async () => {
    const service = new UserService(
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );
    const pw = await service.createRandomPassword(16);
    expect(pw).toMatch(/^[a-zA-Z0-9]{16}$/);
  });
});
