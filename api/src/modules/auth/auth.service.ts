import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { AuthMapper } from './mappers/auth.mapper';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { RegisterResponseDto } from './dtos/register-response.dto';
import { LoginRequestDto } from './dtos/login-request.dto';
import { LoginResponseDto, Tokens } from './dtos/login-response.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(
    registerDto: RegisterRequestDto,
  ): Promise<RegisterResponseDto> {
    const existingUser = await this.prismaService.user.count({
      where: { email: registerDto.email },
    });

    if (existingUser !== 0) {
      throw new ConflictException('User already exist');
    }

    const hashPassword = await bcrypt.hash(registerDto.password, 10);

    const user = await this.prismaService.user.create({
      data: {
        name: registerDto.name,
        email: registerDto.email,
        passwordHash: hashPassword,
      },
    });

    return AuthMapper.toRegisterResponse(user);
  }

  async login(loginDto: LoginRequestDto): Promise<LoginResponseDto> {
    const { email, password } = loginDto;

    const user = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email or password is not valid');
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordMatch) {
      throw new UnauthorizedException('Email or password is not valid');
    }

    const session = await this.prismaService.userSession.create({
      data: {
        userId: user.id,
        tokenHash: 'PENDING',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const tokens = await this.getTokens(
      user.id,
      user.email,
      user.name,
      session.id,
    );

    const tokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.prismaService.userSession.update({
      where: { id: session.id },
      data: { tokenHash },
    });

    return AuthMapper.toLoginResponse(user, tokens);
  }

  async refreshToken(sessionId: string, refreshToken: string): Promise<Tokens> {
    const session = await this.prismaService.userSession.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    if (!session || session.revokedAt || new Date() > session.expiresAt) {
      throw new ForbiddenException('The session has expired');
    }

    const isTokenMatch = await bcrypt.compare(refreshToken, session.tokenHash);

    if (!isTokenMatch) {
      throw new ForbiddenException('Access denied');
    }

    const tokens = await this.getTokens(
      session.user.id,
      session.user.email,
      session.user.name,
      session.id,
    );

    const newTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.prismaService.userSession.update({
      where: { id: session.id },
      data: { tokenHash: newTokenHash },
    });

    return tokens;
  }

  async logout(sessionId: string): Promise<boolean> {
    const session = await this.prismaService.userSession.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.revokedAt || new Date() > session.expiresAt) {
      throw new ForbiddenException('The session has expired');
    }

    await this.prismaService.userSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });

    return true;
  }

  private async getTokens(
    userId: string,
    email: string,
    name: string,
    sessionId: string,
  ): Promise<Tokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email, name, sessionId },
        {
          secret: process.env.JWT_ACCESS_SECRET_KEY || 'ACCESS_SECRET_KEY',
          expiresIn: '30m',
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, sessionId },
        {
          secret: process.env.JWT_REFRESH_SECRET_KEY || 'REFRESH_SECRET_KEY',
          expiresIn: '7d',
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }
}
