import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { User } from './schemas/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';
import HttpStatusCodes from 'src/configurations/HttpStatusCodes';
import { PasswordRecover } from './schemas/passwordRecover.schema';
import { AuthProps, Role, UserProps } from './interfaces/user.interfaces';
import { UserEmailVerification } from './schemas/userEmailVerification.schema';
import { CreateUserDto, LoginUserDto, UpdateUserDto } from './dto/create-user.dto';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const saltOrRounds = 10;

@Injectable()
export class UserService {
  constructor(
    private readonly mailService: MailService,
    private configService: ConfigService,

    @InjectModel(User.name) private userModel: Model<User>,

    @InjectModel(UserEmailVerification.name)
    private userEmailVerificationModel: Model<UserEmailVerification>,

    @InjectModel(PasswordRecover.name)
    private passwordRecoverModel: Model<PasswordRecover>,
  ) {}

  async create(createUserDto: CreateUserDto, roles: Role[]): Promise<any> {
    const createdUser = new this.userModel({ ...createUserDto, roles });

    const hash = await bcrypt.hash(createdUser.password, saltOrRounds);
    createdUser.password = hash;

    const savedUser = await createdUser.save();
    return savedUser;
  }

  private issueJwt(user: UserProps): string {
    return jwt.sign(
      { id: user.id || user._id },
      this.configService.get('JWT_SECRET'),
      { expiresIn: this.configService.get('JWT_TIME') },
    );
  }

  async login(loginDto: LoginUserDto, user: UserProps): Promise<any> {
    if (!user.password) {
      return { msg: 'Invalid credentials', status: false };
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) return { msg: 'Invalid credentials', status: false };

    const token = this.issueJwt(user);

    return {
      token,
      msg: 'Login successful',
      status: true,
    };
  }

  async getNewAccessToken(refreshToken: string): Promise<string> {
    try {
      const response = await axios.post(
        'https://accounts.google.com/o/oauth2/token',
        {
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        },
      );

      return response.data.access_token;
    } catch {
      throw new Error('Failed to refresh the access token.');
    }
  }

  async getProfile(token: string) {
    try {
      return axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${token}`,
      );
    } catch (error) {
      console.error('Failed to revoke the token:', error);
    }
  }

  async isTokenExpired(token: string): Promise<boolean> {
    try {
      const response = await axios.get(
        `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`,
      );

      const expiresIn = response.data.expires_in;

      if (!expiresIn || expiresIn <= 0) {
        return true;
      }
    } catch {
      return true;
    }
  }

  async revokeGoogleToken(token: string) {
    try {
      await axios.get(
        `https://accounts.google.com/o/oauth2/revoke?token=${token}`,
      );
    } catch (error) {
      console.error('Failed to revoke the token:', error);
    }
  }

  async findOneByEmail(email: string): Promise<UserProps> {
    const user = await this.userModel.findOne<UserProps>({ email }).exec();
    return user;
  }

  async findOneByid(id: string): Promise<UserProps> {
    const user = await this.userModel.findOne<UserProps>({ _id: id }).exec();

    return user;
  }

  async findAll() {
    const user = await this.userModel.find<UserProps>();
    return user;
  }

  async findNonExistingEmails(emails: string[]) {
    const foundUsers = await this.userModel
      .find({ email: { $in: emails } })
      .exec();

    const foundEmails = foundUsers.map((user) => user.email);

    const notFoundEmails = emails.filter(
      (email) => !foundEmails.includes(email),
    );

    return notFoundEmails;
  }

  async createUserEmailToken(userData: UserProps): Promise<any> {
    const { email } = userData;
    if (!email) return { msg: 'No email specified' };

    const user = await this.userModel.findOne<UserProps>({ email });
    if (!user) return { msg: 'Invalid user', user: null };

    if (user.isVerified)
      return { msg: 'email is already verified', verified: true };

    const emailToken = (Math.floor(Math.random() * 900000) + 100000).toString();

    const emailVerification = await this.userEmailVerificationModel
      .findOne({ user: new Types.ObjectId(user.id) })
      .exec();

    if (!emailVerification) {
      //create a verification email record
      await this.createEmailRecord(userData, emailToken);

      await this.mailService.sendUserVerificationEmail(userData, emailToken);
    } else {
      const currentTime = Date.now();
      // @ts-expect-error createdAt is attached by Mongoose timestamps
      const createdAtTime = emailVerification.createdAt.getTime();
      const timeDifferenceInMinutes =
        (currentTime - createdAtTime) / (1000 * 60);
      const isLessThan15Minutes = timeDifferenceInMinutes < 2;

      if (isLessThan15Minutes) {
        return { msg: 'Try again in 2 minutes', token: false };
      } else {
        if (emailVerification.isVerified)
          return { msg: 'Account is verified', account: true };

        this.userEmailVerificationModel
          .updateOne(
            { user: new Types.ObjectId(userData.id) },
            {
              $set: {
                emailToken,
              },
            },
          )
          .exec();

        //send the verification link to email address

        await this.mailService.sendUserVerificationEmail(userData, emailToken);

        return { msg: 'verification mail sent to email address', token: false };
      }
    }
  }

  async createEmailRecord(user: UserProps, emailToken: string): Promise<any> {
    const newEmailRecord = new this.userEmailVerificationModel({
      emailToken,
      user,
    });

    return await newEmailRecord.save();
  }

  async verifyEmailToken(emailToken: string) {
    if (!emailToken) return { msg: 'no token specified' };

    const emailData = await this.userEmailVerificationModel.findOne({
      emailToken,
    });

    if (!emailData) return { msg: 'Invalid verification code' };

    // @ts-expect-error the ref is stored as a Mongo ObjectId
    const objectId = new Types.ObjectId(emailData.user);
    const user = await this.userModel.findById<UserProps>(objectId).exec();

    if (!user) return { msg: 'Bad Request' };

    if (user.isVerified) return { msg: 'User is already verified' };

    if (emailData && emailData.isVerified)
      return { msg: 'Email is already verified' };

    await this.userEmailVerificationModel
      .updateOne(
        { emailToken },
        {
          $set: {
            emailToken: '',
            isVerified: true,
          },
        },
      )
      .exec();

    await this.userModel.updateOne<UserProps>(
      { email: user.email },
      {
        $set: { isVerified: true },
      },
    );

    return {
      isVerified: true,
      msg: 'You have been verified',
    };
  }

  async createResetPasswordRecord(user: UserProps, code: string): Promise<any> {
    const newEmailRecord = new this.passwordRecoverModel({ code, user });

    return await newEmailRecord.save();
  }

  async createForgotPasswordCode(user: UserProps): Promise<{
    msg?: string;
    status?: number;
    sent?: boolean;
    email?: string;
  }> {
    const { email } = user;

    const newPasswordCode = (
      Math.floor(Math.random() * 900000) + 1000000
    ).toString();

    const userRecord = await this.passwordRecoverModel.findOne({
      user: new Types.ObjectId(user.id),
    });

    if (!userRecord) {
      //create password token
      this.createResetPasswordRecord(user, newPasswordCode);

      //send the rest password link to email address
      this.mailService.sendForgotPasswordEmail(email, newPasswordCode);

      return {
        msg: 'Check your email for instructions',
        status: HttpStatusCodes.OK,
        sent: true,
        email,
      };
    } else {
      const currentTime = Date.now();

      // @ts-expect-error createdAt is attached by Mongoose timestamps
      const createdAtTime = userRecord.createdAt.getTime();
      const timeDifferenceInMinutes =
        (currentTime - createdAtTime) / (1000 * 60);
      const isLessThan15Minutes = timeDifferenceInMinutes < 2;

      if (isLessThan15Minutes) {
        return {
          msg: 'Try again in 2 minutes',
          status: HttpStatusCodes.BAD_REQUEST,
          sent: true,
          email,
        };
      } else {
        await this.passwordRecoverModel
          .updateOne(
            { user: new Types.ObjectId(user._id) },
            { $set: { code: newPasswordCode } },
          )
          .exec();

        //send the forgot password link to email address
        this.mailService.sendForgotPasswordEmail(email, newPasswordCode);

        return {
          msg: 'Instructions sent to your email address',
          status: HttpStatusCodes.OK,
          sent: true,
          email,
        };
      }
    }
  }

  async verifyResetPasswordCode(code: string): Promise<{
    msg?: string;
    redirect?: boolean;
    statusCode?: number;
    userId?: string;
    code?: string;
  }> {
    if (!code)
      return {
        msg: 'no token specified',
        redirect: true,
      };

    const pwdData: any = await this.passwordRecoverModel.findOne({ code });

    if (!pwdData)
      return {
        msg: 'Invalid verification code',
        statusCode: HttpStatusCodes.BAD_REQUEST,
      };

    const createdAtTime = pwdData.createdAt?.getTime();
    if (!createdAtTime || Date.now() - createdAtTime > 30 * 60 * 1000) {
      await this.passwordRecoverModel.deleteOne({ _id: pwdData._id }).exec();
      return {
        msg: 'Verification code has expired',
        statusCode: HttpStatusCodes.BAD_REQUEST,
      };
    }

    const userId =
      typeof pwdData.user === 'object' && pwdData.user?.id
        ? pwdData.user.id
        : pwdData.user;
    if (!Types.ObjectId.isValid(userId)) {
      return {
        msg: 'Invalid verification code',
        statusCode: HttpStatusCodes.BAD_REQUEST,
      };
    }

    const user = await this.userModel.findById<UserProps>(
      new Types.ObjectId(userId),
    );

    if (!user)
      return {
        msg: 'Bad Request',
        redirect: true,
        statusCode: HttpStatusCodes.PERMANENT_REDIRECT,
      };

    if (user.isBanned)
      return {
        msg: "You're not authorized to make this request",
        statusCode: HttpStatusCodes.UNAUTHORIZED,
      };

    return { userId: user.id, code: pwdData.code };
  }

  async updateUserPassword(data: {
    id: string;
    code: string;
    password: string;
    cpassword: string;
  }): Promise<{ msg: string; statusCode: number }> {
    if (!data.password || data.password !== data.cpassword) {
      return {
        msg: 'Passwords do not match',
        statusCode: HttpStatusCodes.BAD_REQUEST,
      };
    }

    if (!Types.ObjectId.isValid(data.id) || !data.code) {
      return {
        msg: 'Forbidden Request',
        statusCode: HttpStatusCodes.FORBIDDEN,
      };
    }

    const isCodeValid = await this.passwordRecoverModel.findOne({
      code: data.code,
      user: new Types.ObjectId(data.id),
    });

    if (!isCodeValid) {
      return {
        msg: 'Forbidden Request',
        statusCode: HttpStatusCodes.FORBIDDEN,
      };
    }

    const createdAtTime = (
      isCodeValid as PasswordRecover & { createdAt?: Date }
    ).createdAt?.getTime();
    if (!createdAtTime || Date.now() - createdAtTime > 30 * 60 * 1000) {
      await this.passwordRecoverModel
        .deleteOne({ _id: isCodeValid._id })
        .exec();
      return {
        msg: 'Verification code has expired',
        statusCode: HttpStatusCodes.FORBIDDEN,
      };
    }

    const saltOrRounds = 10;
    const newPasswordHash = await bcrypt.hash(data.password, saltOrRounds);

    const updated = await this.userModel
      .updateOne({ _id: data.id }, { password: newPasswordHash })
      .exec();

    await this.passwordRecoverModel
      .updateOne({ code: data.code }, { code: '' })
      .exec();

    if (updated.modifiedCount > 0)
      return {
        msg: 'Password updated successfully',
        statusCode: HttpStatusCodes.OK,
      };

    return {
      msg: 'Password not updated',
      statusCode: HttpStatusCodes.BAD_REQUEST,
    };
  }

  async updateUserProflie(data: UpdateUserDto, user: any) {
    const updates: Partial<
      Pick<UserProps, 'firstname' | 'lastname' | 'profileImage'>
    > = {};
    if (data.firstname !== undefined) updates.firstname = data.firstname;
    if (data.lastname !== undefined) updates.lastname = data.lastname;
    if (data.profileImage !== undefined)
      updates.profileImage = data.profileImage;

    if (Object.keys(updates).length === 0) {
      return { acknowledged: true, modifiedCount: 0 };
    }

    return await this.userModel.updateOne(
      { _id: user._id },
      { $set: updates },
    );
  }

  async findByIds(userIds: Types.ObjectId[]): Promise<any> {
    return await this.userModel.find(
      { _id: { $in: userIds } },
      'firstname lastname',
    );
  }

  async getUsersByIdsAndMore(userIds: string[]): Promise<User[]> {
    return this.userModel.find({ _id: { $in: userIds } }).exec();
  }

  async createRandomPassword(length: number) {
    const charset =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let password = '';

    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }

    return password;
  }

  async createUsersWithRandomPasswords(notFoundEmails: string[]) {
    const usersToCreate: AuthProps[] = [];

    for (const email of notFoundEmails) {
      const password = await this.createRandomPassword(8);

      await this.create(
        {
          email,
          password,
          cpassword: '',
        },
        [Role.User],
      );

      usersToCreate.push({ email, password });
    }

    return usersToCreate;
  }

  async findOneAndUpdateByEmail(
    id: string,
    update: Partial<User>,
  ): Promise<UserProps> {
    return this.userModel.findOneAndUpdate({ _id: id }, update, { new: true });
  }

  async loginWithGoogle(accessToken: string): Promise<any> {
    if (!accessToken || typeof accessToken !== 'string') {
      throw new HttpException(
        'Invalid Google access token',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const expectedClientId =
        this.configService.get('GOOGLE_CLIENT_ID') ||
        process.env.GOOGLE_CLIENT_ID;
      if (!expectedClientId) {
        throw new Error('GOOGLE_CLIENT_ID is not configured');
      }

      // 1. Verify the Google access token audience and email verification via tokeninfo
      const tokenInfo = await axios.get(
        'https://oauth2.googleapis.com/tokeninfo',
        { params: { access_token: accessToken } },
      );

      const { aud, email_verified: tokenEmailVerified } = tokenInfo.data || {};
      if (aud !== expectedClientId) {
        throw new Error('Google token audience mismatch');
      }

      // 2. Fetch Google user profile
      const googleUser = await this.getProfile(accessToken);
      const {
        id: googleId,
        email,
        given_name,
        family_name,
        picture,
        verified_email,
      } = googleUser?.data || {};

      const isEmailVerified =
        verified_email === true ||
        tokenEmailVerified === true ||
        tokenEmailVerified === 'true';

      if (!email || !isEmailVerified) {
        throw new Error('Google email is missing or unverified');
      }

      // 3. Look up existing user or create a passwordless Google account
      let userData: any = await this.findOneByEmail(email);
      if (!userData) {
        const createdUser = new this.userModel({
          email,
          firstname: given_name,
          lastname: family_name,
          profileImage: picture,
          roles: [Role.User],
          isVerified: true,
          authProvider: 'google',
          googleId,
        });
        userData = await createdUser.save();
      } else if (!userData.isVerified) {
        // Unverified local account may have been pre-registered by someone else;
        // clear its password before marking verified via Google.
        userData = await this.userModel
          .findOneAndUpdate(
            { _id: userData._id },
            {
              $unset: { password: '' },
              $set: {
                isVerified: true,
                authProvider: 'google',
                ...(googleId ? { googleId } : {}),
              },
            },
            { new: true },
          )
          .exec();
      } else if (googleId && !userData.googleId) {
        userData = await this.userModel
          .findOneAndUpdate(
            { _id: userData._id },
            { $set: { googleId } },
            { new: true },
          )
          .exec();
      }

      // 4. Issue JWT directly without comparing against a shared password
      const token = this.issueJwt(userData);
      const { password, createdAt, updatedAt, ...user } = userData.toObject();
      void password;
      void createdAt;
      void updatedAt;

      return {
        token,
        msg: 'Login successful',
        status: true,
        user,
        isAuthenticated: true,
      };
    } catch {
      throw new HttpException(
        'Invalid Google access token',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
