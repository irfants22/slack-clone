import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WorkspaceMemberService } from './workspace-member.service';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { CreateWorkspaceMemberRequestDto } from './dtos/create-workspace-member-request.dto';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { WorkspaceMemberDto } from './dtos/workspace-member.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';
import { WorkspaceRolesGuard } from 'src/shared/guards/workspace-roles.guard';
import { WorkspaceRoles } from 'src/shared/decorators/workspace-roles.decorator';
import { GetWorkspaceMembersQueryDto } from './dtos/get-workspace-members-query.dto';
import { CurrentWorkspaceMember } from 'src/shared/decorators/current-workspace-member.decorator';
import { type WorkspaceMember } from 'src/generated/prisma/client';

@ApiTags('Workspace Member')
@Controller('api/workspace/:workspaceId/members')
export class WorkspaceMemberController {
  constructor(private workspaceMemberService: WorkspaceMemberService) {}

  @ApiOperation({ summary: 'Create Workspace Member' })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceRolesGuard)
  @WorkspaceRoles('owner', 'admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createWorkspaceMember(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateWorkspaceMemberRequestDto,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const result = await this.workspaceMemberService.createWorkspaceMember(
      workspaceId,
      dto,
    );
    return { data: result };
  }

  @ApiOperation({ summary: 'Get Workspace Members' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
    isArray: true,
  })
  @UseGuards(JwtAccessGuard, WorkspaceRolesGuard)
  @Get()
  @HttpCode(HttpStatus.OK)
  async getWorkspaceMembers(
    @Param('workspaceId') workspaceId: string,
    @Query() query: GetWorkspaceMembersQueryDto,
  ): Promise<ApiResponseDto<WorkspaceMemberDto[]>> {
    const result = await this.workspaceMemberService.getWorkspaceMembers(
      workspaceId,
      query,
    );
    return result;
  }

  @ApiOperation({ summary: 'Get Workspace Member Profile' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceRolesGuard)
  @Get('/me')
  @HttpCode(HttpStatus.OK)
  async getWorkspaceMemberProfile(
    @CurrentWorkspaceMember() member: WorkspaceMember,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const result =
      await this.workspaceMemberService.getWorkspaceMemberProfile(member);
    return { data: result };
  }
}
