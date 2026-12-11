import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from '../classes/request.class';
import { IS_PUBLIC_KEY } from '../decorators/set-metadata/public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const { user }: Request = context.switchToHttp().getRequest();

    if (!user?.id)
      throw new UnauthorizedException('Silakan login terlebih dahulu');

    return true;
  }
}
