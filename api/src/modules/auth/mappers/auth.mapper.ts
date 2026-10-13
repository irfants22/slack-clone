import { User } from 'src/generated/prisma/client';
import { RegisterResponseDto } from '../dtos/register-response.dto';
import { LoginResponseDto, Tokens } from '../dtos/login-response.dto';

export class AuthMapper {
  static toRegisterResponse(user: User): RegisterResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
      lastActiveAt: user.lastActiveAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  static toLoginResponse(user: User, tokens: Tokens): LoginResponseDto {
    return {
      user: this.toRegisterResponse(user),
      tokens: tokens,
    };
  }
}
