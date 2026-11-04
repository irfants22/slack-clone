import { User, UserSession } from 'src/generated/prisma/client';
import { UserDto } from '../dtos/user.dto';
import { SessionListDto } from '../dtos/session.dto';

export class UserMapper {
  public static toUserResponse(user: User): UserDto {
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

  public static toSessionListResponse(
    sessions: UserSession[],
    currentSession: UserSession,
  ): SessionListDto[] {
    const sessionList = sessions.map((session): SessionListDto => {
      return {
        id: session.id,
        userId: session.userId,
        isCurrent: session.id === currentSession.id,
        expiresAt: session.expiresAt,
        revokedAt: session.revokedAt,
        createdAt: session.createdAt,
      };
    });
    return sessionList;
  }
}
