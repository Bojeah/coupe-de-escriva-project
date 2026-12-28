import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from '@/modules/users/users.service';
import { verify } from 'jsonwebtoken';

@Injectable()
export class VerifyLogin implements CanActivate {
  constructor(private readonly usersService: UserService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const access_token = request.headers?.['x-access-token'];

    if (!access_token) {
      throw new UnauthorizedException('Access token required');
    }

    let id: string;
    try {
      const payload: any = verify(access_token, process.env.JWT_SECRET);
      id = payload?.id;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }

    if (!id) {
      throw new UnauthorizedException('Invalid access token');
    }

    const user = await this.usersService.findOneByid(id);
    if (!user) {
      throw new UnauthorizedException('Invalid access token');
    }

    const { password, createdAt, updatedAt, ...userObject } = user.toObject();
    void password;
    void createdAt;
    void updatedAt;

    if (userObject.isBanned) {
      throw new ForbiddenException('Account is banned');
    }

    request.user = userObject;
    return true;
  }
}
