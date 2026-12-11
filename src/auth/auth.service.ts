import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { selectUser } from '../user/user.select';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './types/jwt-payload.type';

export const PASSWORD_SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private async issueToken(user: { id: string; email: string }) {
    const payload: JwtPayload = { sub: user.id, email: user.email };

    return this.jwtService.signAsync(payload);
  }

  async register({ password, ...registerDto }: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      select: { id: true },
      where: { email: registerDto.email },
    });

    if (existing) throw new BadRequestException('Email sudah terdaftar');

    const user = await this.prisma.user.create({
      select: selectUser,
      data: {
        ...registerDto,
        passwordHash: await hash(password, PASSWORD_SALT_ROUNDS),
      },
    });

    return { accessToken: await this.issueToken(user), user };
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({
      select: { ...selectUser, passwordHash: true },
      where: { email },
    });

    if (!user || !(await compare(password, user.passwordHash)))
      throw new UnauthorizedException('Email atau password salah');

    if (!user.isActive) throw new UnauthorizedException('Akun tidak aktif');

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...userWithoutPassword } = user;

    return {
      accessToken: await this.issueToken(user),
      user: userWithoutPassword,
    };
  }
}
