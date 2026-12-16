import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { WorkspaceRolesGuard } from 'src/shared/guards/workspace-roles.guard';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';
import { ConversationDto } from './dtos/conversation.dto';
import { CurrentWorkspaceMember } from 'src/shared/decorators/current-workspace-member.decorator';
import { type WorkspaceMember } from 'src/generated/prisma/client';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateChannelRequestDto } from './dtos/create-channel-request.dto';
import { ConversationAccessGuard } from 'src/shared/guards/conversation-access.guard';
import { ConversationTypes } from 'src/shared/decorators/conversation-types.decorator';
import { type Request } from 'express';

@ApiTags('Conversation')
@Controller('api/workspace/:workspaceId')
@UseGuards(JwtAccessGuard, WorkspaceRolesGuard)
export class ConversationController {
  constructor(private conversationService: ConversationService) {}

  @ApiOperation({
    summary: 'Create Channel',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: ConversationDto,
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
    @CurrentWorkspaceMember() workspaceMember: WorkspaceMember,
  ): Promise<ApiResponseDto<ConversationDto[]>> {
    const result = await this.conversationService.getChannels(workspaceMember);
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
  @Get('/channels/:conversationId')
  @HttpCode(HttpStatus.OK)
  async getChannel(
    @Param('conversationId') conversationId: string,
    @CurrentWorkspaceMember() workspaceMember: WorkspaceMember,
  ): Promise<ApiResponseDto<ConversationDto>> {
    const result = await this.conversationService.getChannel(
      conversationId,
      workspaceMember,
    );
    return { data: result };
  }
}
