import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { verify } from 'jsonwebtoken';
import { UserService } from '../../../modules/users/users.service';
import { Role } from '../../../modules/users/interfaces/user.interfaces';
import { ROLES_KEY } from '../roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    let user = request.user;

    if (!user) {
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

      const foundUser = await this.userService.findOneByid(id);
      if (!foundUser) {
        throw new UnauthorizedException('Invalid access token');
      }

      const { password, createdAt, updatedAt, ...sanitized } =
        foundUser.toObject();
      void password;
      void createdAt;
      void updatedAt;
      user = sanitized;
      request.user = user;
    }

    if (user.isBanned) {
      throw new ForbiddenException('Account is banned');
    }

    const roles: Role[] = Array.isArray(user.roles) ? user.roles : [];
    const hasRole = requiredRoles.some((requiredRole) =>
      roles.includes(requiredRole),
    );

    if (!hasRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
