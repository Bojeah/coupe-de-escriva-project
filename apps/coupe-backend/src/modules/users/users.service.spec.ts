import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './users.service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService],
    })
      .useMocker(() => ({}))
      .compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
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
      code: '123456',
      user: expect.anything(),
    });
    expect(userModel.updateOne).not.toHaveBeenCalled();
  });
});
