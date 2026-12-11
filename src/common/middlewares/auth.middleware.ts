import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { AuthContextService } from '../../auth/auth-context.service';
import { JwtPayload } from '../../auth/types/jwt-payload.type';
import { CaslAbilityFactory } from '../../casl/casl-ability.factory';
import { UserPayload } from '../classes/user-payload.class';

const extractBearerToken = (request: Request): string | null => {
  const [type, token] = request.headers.authorization?.split(' ') ?? [];

  return type?.toLowerCase() === 'bearer' && token ? token : null;
};

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authContextService: AuthContextService,
    private readonly caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async use(req: Request, res: Response, next: () => void) {
    const token = extractBearerToken(req);

    if (!token) return next();

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Token tidak valid atau kedaluwarsa');
    }

    const context = await this.authContextService.get(payload.sub);

    if (!context)
      throw new UnauthorizedException('User tidak ditemukan atau tidak aktif');

    const userPayload = new UserPayload();
    userPayload.id = context.user.id;
    userPayload.name = context.user.name;
    userPayload.email = context.user.email;
    userPayload.ability = this.caslAbilityFactory.createAbility(
      this.caslAbilityFactory.getRawRules(context),
    );

    req.user = userPayload;

    next();
  }
}
