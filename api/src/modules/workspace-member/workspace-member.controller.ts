import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { WorkspaceAccessGuard } from 'src/shared/guards/workspace-access.guard';
import { WorkspaceRoles } from 'src/shared/decorators/workspace-roles.decorator';
import { GetWorkspaceMembersQueryDto } from './dtos/get-workspace-members-query.dto';
import { CurrentWorkspaceMember } from 'src/shared/decorators/current-workspace-member.decorator';
import { type WorkspaceMember } from 'src/generated/prisma/client';
import { UpdateWorkspaceMemberProfileRequest } from './dtos/update-workspace-member-profile-request.dto';
import { UpdateWorkspaceMemberRoleRequest } from './dtos/update-workspace-member-role-request.dto';

@ApiTags('Workspace Member')
@Controller('api/workspace/:workspaceId/members')
export class WorkspaceMemberController {
  constructor(private workspaceMemberService: WorkspaceMemberService) {}

  @ApiOperation({
    summary: 'Create Workspace Member',
    description: 'Owner & Admin',
  })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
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

  @ApiOperation({ summary: 'Get Workspace Members', description: 'All roles' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
    isArray: true,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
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

  @ApiOperation({
    summary: 'Get Workspace Member Profile',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @Get('/me')
  @HttpCode(HttpStatus.OK)
  async getWorkspaceMemberProfile(
    @CurrentWorkspaceMember() member: WorkspaceMember,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const result =
      await this.workspaceMemberService.getWorkspaceMemberProfile(member);
    return { data: result };
  }

  @ApiOperation({
    summary: 'Update Workspace Member Profile',
    description: 'All roles',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @Patch('/me')
  @HttpCode(HttpStatus.OK)
  async updateWorkspaceMemberProfile(
    @CurrentWorkspaceMember() member: WorkspaceMember,
    @Body() dto: UpdateWorkspaceMemberProfileRequest,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const result =
      await this.workspaceMemberService.updateWorkspaceMemberProfile(
        member,
        dto,
      );
    return { data: result };
  }

  @ApiOperation({ summary: 'Leave The Workspace', description: 'All roles' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: 'string',
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @Delete('/me')
  @HttpCode(HttpStatus.OK)
  async leaveWorkSpace(
    @CurrentWorkspaceMember() member: WorkspaceMember,
  ): Promise<ApiResponseDto<string>> {
    await this.workspaceMemberService.leaveWorkspace(member);
    return { data: 'OK' };
  }

  @ApiOperation({
    summary: 'Update Workspace Member Role',
    description: 'Owner & Admin',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @WorkspaceRoles('owner', 'admin')
  @Patch('/:memberId/role')
  @HttpCode(HttpStatus.OK)
  async updateWorkspaceMemberRole(
    @CurrentWorkspaceMember() requester: WorkspaceMember,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateWorkspaceMemberRoleRequest,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const result = await this.workspaceMemberService.updateWorkspaceMemberRole(
      requester,
      memberId,
      dto,
    );
    return { data: result };
  }

  @ApiOperation({
    summary: 'Delete Workspace Member',
    description: 'Owner & Admin',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: 'string',
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @WorkspaceRoles('owner', 'admin')
  @Delete('/:memberId')
  @HttpCode(HttpStatus.OK)
  async deleteWorkspaceMember(
    @CurrentWorkspaceMember() requester: WorkspaceMember,
    @Param('memberId') memberId: string,
  ): Promise<ApiResponseDto<string>> {
    await this.workspaceMemberService.deleteWorkspaceMember(
      requester,
      memberId,
    );
    return { data: 'OK' };
  }
}
