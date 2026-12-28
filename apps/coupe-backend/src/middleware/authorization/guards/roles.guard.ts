import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserService } from '../../../modules/users/users.service';
import { Role } from '../../../modules/users/interfaces/user.interfaces';
import { ROLES_KEY } from '../roles.decorator';
import { verify } from 'jsonwebtoken';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<any> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const headers = context.switchToHttp().getRequest().headers;
    const request = context.switchToHttp().getRequest();
    const access_token = headers['x-access-token'];

    if (!access_token) {
      throw new UnauthorizedException('Access token required');
    }

    let id: string;
    try {
      const payload: any = verify(access_token, process.env.JWT_SECRET);
      id = payload?.id;
      if (!id) throw new UnauthorizedException('Invalid access token');
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }

    const foundUser = await this.userService.findOneByid(id);
    if (!foundUser) {
      throw new UnauthorizedException('Invalid access token');
    }

    const { password, createdAt, updatedAt, ...user } = foundUser.toObject();

    void password;
    void createdAt;
    void updatedAt;
    request.user = user;
    const roles: Role[] = Array.isArray(user.roles) ? user.roles : [];
    const role = requiredRoles.some((requiredRole) =>
      roles.includes(requiredRole),
    );

    if (!role) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}