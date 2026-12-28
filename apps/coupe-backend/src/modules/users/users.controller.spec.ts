import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { MailService } from '../mail/mail.service';
import { VerifyLogin } from '@/middleware/authorization/verifylogin.strategy';
import { UserController } from './users.controller';
import { UserService } from './users.service';

describe('UsersController', () => {
  let controller: UserController;
  let app: INestApplication;
  let updateUserProflie: jest.Mock;

  beforeEach(async () => {
    updateUserProflie = jest
      .fn()
      .mockResolvedValue({ acknowledged: true, modifiedCount: 1 });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: { updateUserProflie },
        },
        {
          provide: MailService,
          useValue: {},
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn() },
        },
      ],
    })
      .overrideGuard(VerifyLogin)
      .useValue({
        canActivate: (context: any) => {
          const req = context.switchToHttp().getRequest();
          req.user = { _id: '507f1f77bcf86cd799439011', roles: ['user'] };
          return true;
        },
      })
      .compile();

    controller = module.get<UserController>(UserController);
    app = module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('PUT /user allows updating firstname, lastname, and profileImage', async () => {
    await request(app.getHttpServer())
      .put('/user')
      .send({
        firstname: 'Ada',
        lastname: 'Lovelace',
        profileImage: 'https://example.com/ada.png',
      })
      .expect(200)
      .expect({ updated: true });

    expect(updateUserProflie).toHaveBeenCalledWith(
      {
        firstname: 'Ada',
        lastname: 'Lovelace',
        profileImage: 'https://example.com/ada.png',
      },
      { _id: '507f1f77bcf86cd799439011', roles: ['user'] },
    );
  });

  it.each([
    { roles: ['admin'] },
    { isVerified: true },
    { isBanned: false },
    { password: 'new-plaintext-password' },
    { email: 'other@example.com' },
    { $set: { roles: ['admin'] } },
  ])(
    'PUT /user rejects non-whitelisted payload %p with 400',
    async (payload) => {
      await request(app.getHttpServer()).put('/user').send(payload).expect(400);
      expect(updateUserProflie).not.toHaveBeenCalled();
    },
  );
});
