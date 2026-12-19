import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { WorkspaceAccessGuard } from 'src/shared/guards/workspace-access.guard';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';
import { ConversationDto } from './dtos/conversation.dto';
import { CurrentWorkspaceMember } from 'src/shared/decorators/current-workspace-member.decorator';
import type {
  Conversation,
  ConversationMember,
  WorkspaceMember,
} from 'src/generated/prisma/client';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateChannelRequestDto } from './dtos/create-channel-request.dto';
import { ConversationAccessGuard } from 'src/shared/guards/conversation-access.guard';
import { ConversationTypes } from 'src/shared/decorators/conversation-types.decorator';
import { GetChannelsQueryDto } from './dtos/get-channels-query.dto';
import { AllowNonMember } from 'src/shared/decorators/allow-non-member.decorator';
import { CurrentConversation } from 'src/shared/decorators/current-conversation.decorator';
import { CurrentConversationMember } from 'src/shared/decorators/current-conversation-member.decorator';
import { ConversationRoles } from 'src/shared/decorators/conversation-roles.decorator';
import { UpdateChannelRequestDto } from './dtos/update-channel-request.dto';
import { WorkspaceAdminOverride } from 'src/shared/decorators/workspace-admin-override.decorator';

@ApiTags('Conversation')
@Controller('api/workspace/:workspaceId')
@UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
export class ConversationController {
  constructor(private conversationService: ConversationService) {}

  @ApiOperation({
    summary: 'Create Channel',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: ConversationDto,
    isArray: true,
  })
  @Post('/channels')
  @HttpCode(HttpStatus.CREATED)
  async createChannel(
    @Body() dto: CreateChannelRequestDto,
    @CurrentWorkspaceMember() workspaceMember: WorkspaceMember,
  ): Promise<ApiResponseDto<ConversationDto>> {
    const result = await this.conversationService.createChannel(
      dto,
      workspaceMember,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Get User Channels',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: ConversationDto,
  })
  @Get('/channels')
  @HttpCode(HttpStatus.OK)
  async getChannels(
    @Query() query: GetChannelsQueryDto,
    @CurrentWorkspaceMember() workspaceMember: WorkspaceMember,
  ): Promise<ApiResponseDto<ConversationDto[]>> {
    const result = await this.conversationService.getChannels(
      query,
      workspaceMember,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Get Channel Detail',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: ConversationDto,
  })
  @UseGuards(ConversationAccessGuard)
  @ConversationTypes('channel')
  @AllowNonMember()
  @Get('/channels/:conversationId')
  @HttpCode(HttpStatus.OK)
  async getChannel(
    @CurrentConversation() conversation: Conversation,
    @CurrentConversationMember() membership: ConversationMember | null,
  ): Promise<ApiResponseDto<ConversationDto>> {
    const result = await this.conversationService.getChannel(
      conversation,
      membership,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Update Channel',
    description: 'Admin',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: ConversationDto,
  })
  @UseGuards(ConversationAccessGuard)
  @ConversationTypes('channel')
  @ConversationRoles('admin')
  @WorkspaceAdminOverride()
  @Patch('/channels/:conversationId')
  @HttpCode(HttpStatus.OK)
  async updateChannel(
    @CurrentConversation() conversation: Conversation,
    @CurrentConversationMember() membership: ConversationMember | null,
    @Body() dto: UpdateChannelRequestDto,
  ): Promise<ApiResponseDto<ConversationDto>> {
    const result = await this.conversationService.updateChannel(
      conversation,
      membership,
      dto,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Join the Channel',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: ConversationDto,
  })
  @UseGuards(ConversationAccessGuard)
  @ConversationTypes('channel')
  @AllowNonMember()
  @Post('/channels/:conversationId/join')
  @HttpCode(HttpStatus.OK)
  async joinChannel(
    @CurrentConversation() conversation: Conversation,
    @CurrentConversationMember() membership: ConversationMember | null,
    @CurrentWorkspaceMember() workspaceMember: WorkspaceMember,
  ): Promise<ApiResponseDto<ConversationDto>> {
    const result = await this.conversationService.joinChannel(
      conversation,
      membership,
      workspaceMember,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Leave the Channel',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: 'string',
  })
  @UseGuards(ConversationAccessGuard)
  @ConversationTypes('channel')
  @AllowNonMember()
  @Delete('/channels/:conversationId/join')
  @HttpCode(HttpStatus.OK)
  async leaveChannel(
    @CurrentConversation() conversation: Conversation,
    @CurrentConversationMember() membership: ConversationMember | null,
  ): Promise<ApiResponseDto<string>> {
    await this.conversationService.leaveChannel(conversation, membership);
    return { data: 'OK' };
  }
}
