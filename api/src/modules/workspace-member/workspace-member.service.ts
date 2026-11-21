import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { WorkspaceMemberDto } from './dtos/workspace-member.dto';
import { CreateWorkspaceMemberRequestDto } from './dtos/create-workspace-member-request.dto';
import { WorkspaceMemberMapper } from './mappers/workspace-member.mapper';
import { generateUniqueUsername } from './helpers/generate-unique-username';
import { Prisma } from 'src/generated/prisma/client';

@Injectable()
export class WorkspaceMemberService {
  constructor(private prismaService: PrismaService) {}

  async createWorkspaceMember(
    workspaceId: string,
    dto: CreateWorkspaceMemberRequestDto,
  ): Promise<WorkspaceMemberDto> {
    const user = await this.prismaService.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    try {
      return await this.prismaService.$transaction(async (trx) => {
        const existingMember = await trx.workspaceMember.findUnique({
          where: { workspaceId_userId: { workspaceId, userId: user.id } },
        });

        if (existingMember) {
          throw new ConflictException(
            'User is already a member of this workspace',
          );
        }

        const username = await generateUniqueUsername(
          trx,
          workspaceId,
          user.name,
        );

        const member = await trx.workspaceMember.create({
          data: {
            userId: user.id,
            workspaceId,
            username,
            role: 'member',
          },
        });

        const defaultChannel = await trx.conversation.findFirst({
          where: { workspaceId, name: 'general', type: 'channel' },
        });

        if (defaultChannel) {
          await trx.conversationMember.create({
            data: {
              conversationId: defaultChannel.id,
              memberId: member.id,
              role: 'member',
            },
          });
        }

        return WorkspaceMemberMapper.toWorkspaceMemberResponse(member, user);
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Data conflict, please try again');
      }
      throw e;
    }
  }
}
