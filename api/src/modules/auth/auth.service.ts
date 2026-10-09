import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { AuthMapper } from './mappers/auth.mapper';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { RegisterResponseDto } from './dtos/register-response.dto';

@Injectable()
export class AuthService {
  constructor(private prismaService: PrismaService) {}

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
}
