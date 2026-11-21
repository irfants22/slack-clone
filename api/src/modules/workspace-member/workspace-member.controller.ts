import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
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
}
