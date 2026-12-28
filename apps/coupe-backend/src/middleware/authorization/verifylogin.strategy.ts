import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '@/modules/users/users.service';
import { verify } from 'jsonwebtoken';

@Injectable()
export class VerifyLogin implements CanActivate {
  constructor(private readonly usersService: UserService) {}

  async canActivate(context: ExecutionContext): Promise<any> {
    const request = context.switchToHttp().getRequest();
    const headers = context.switchToHttp().getRequest().headers;
    const access_token = headers['x-access-token'];

    if (!access_token) {
      throw new UnauthorizedException('Access token required');
    }

    try {
      const { id }: any = verify(access_token, process.env.JWT_SECRET);

      if (!id) throw new UnauthorizedException('Invalid access token');

      const user = await this.usersService.findOneByid(id);
      if (!user) throw new UnauthorizedException('Invalid access token');

      const { password, createdAt, updatedAt, ...userObject } = user.toObject();

      void password;
      void createdAt;
      void updatedAt;
      request.user = userObject;
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
