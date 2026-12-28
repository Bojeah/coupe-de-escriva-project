import { createHash } from 'crypto';
import { UserService } from './users.service';

describe('UserService', () => {
  it('updateUserProflie only updates allowlisted fields via $set', async () => {
    const updateOne = jest
      .fn()
      .mockResolvedValue({ acknowledged: true, modifiedCount: 1 });
    const service = new UserService(
      {} as any,
      {} as any,
      { updateOne } as any,
      {} as any,
      {} as any,
    );

    await service.updateUserProflie(
      {
        firstname: 'Ada',
        lastname: 'Lovelace',
        roles: ['admin'],
        isVerified: true,
        isBanned: false,
        password: 'hacked',
      } as any,
      { _id: '507f1f77bcf86cd799439011' },
    );

    expect(updateOne).toHaveBeenCalledWith(
      { _id: '507f1f77bcf86cd799439011' },
      {
        $set: {
          firstname: 'Ada',
          lastname: 'Lovelace',
        },
      },
    );
  });

  it('updateUserProflie skips DB write when no allowed fields are provided', async () => {
    const updateOne = jest.fn();
    const service = new UserService(
      {} as any,
      {} as any,
      { updateOne } as any,
      {} as any,
      {} as any,
    );

    const result = await service.updateUserProflie(
      { roles: ['admin'] } as any,
      { _id: '507f1f77bcf86cd799439011' },
    );

    expect(updateOne).not.toHaveBeenCalled();
    expect(result).toEqual({ acknowledged: true, modifiedCount: 0 });
  });

  it('finds users without populating paths missing from the user schema', async () => {
    const user = { _id: '507f1f77bcf86cd799439011', roles: ['admin'] };
    const exec = jest.fn().mockResolvedValue(user);
    const userModel = {
      findOne: jest.fn().mockReturnValue({ exec }),
    };
    const directService = new UserService(
      {} as any,
      {} as any,
      userModel as any,
      {} as any,
      {} as any,
    );

    await expect(
      directService.findOneByid('507f1f77bcf86cd799439011'),
    ).resolves.toBe(user);
    expect(userModel.findOne).toHaveBeenCalledWith({
      _id: '507f1f77bcf86cd799439011',
    });
    expect(exec).toHaveBeenCalled();
  });

  it('rejects mismatched password confirmation', async () => {
    const passwordRecoverModel = { findOne: jest.fn() };
    const userModel = { updateOne: jest.fn() };
    const directService = new UserService(
      {} as any,
      {} as any,
      userModel as any,
      {} as any,
      passwordRecoverModel as any,
    );

    const result = await directService.updateUserPassword({
      id: '507f1f77bcf86cd799439011',
      code: '123456',
      password: 'password-one',
      cpassword: 'password-two',
    });

    expect(result.statusCode).toBe(400);
    expect(passwordRecoverModel.findOne).not.toHaveBeenCalled();
  });

  it('requires a reset code bound to the submitted user', async () => {
    const passwordRecoverModel = { findOne: jest.fn().mockResolvedValue(null) };
    const userModel = { updateOne: jest.fn() };
    const directService = new UserService(
      {} as any,
      {} as any,
      userModel as any,
      {} as any,
      passwordRecoverModel as any,
    );

    const result = await directService.updateUserPassword({
      id: '507f1f77bcf86cd799439011',
      code: '123456',
      password: 'password-one',
      cpassword: 'password-one',
    });

    expect(result.statusCode).toBe(403);
    expect(passwordRecoverModel.findOne).toHaveBeenCalledWith({
      code: createHash('sha256').update('123456').digest('hex'),
      user: expect.anything(),
    });
    expect(userModel.updateOne).not.toHaveBeenCalled();
  });
});
