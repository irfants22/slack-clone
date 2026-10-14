import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { UserDto } from './dtos/user.dto';
import { UserMapper } from './mappers/user.mapper';
import { SessionListDto } from './dtos/session.dto';

@Injectable()
export class UserService {
  constructor(private prismaService: PrismaService) {}

  async getCurrentUser(userId: string): Promise<UserDto> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return UserMapper.toUserResponse(user);
  }

  async getUserSessions(
    userId: string,
    sessionId: string,
  ): Promise<SessionListDto[]> {
    const activeSessionList = await this.prismaService.userSession.findMany({
      where: { userId, revokedAt: null },
    });

    const currentSession = await this.prismaService.userSession.findUnique({
      where: { id: sessionId },
    });

    return UserMapper.toSessionListResponse(activeSessionList, currentSession!);
  }
}
