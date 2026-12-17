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
  Req,
  UseGuards,
} from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { type Request } from 'express';
import { CreateWorkspaceRequestDto } from './dtos/create-workspace-request.dto';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { CreateWorkspaceResponseDto } from './dtos/create-workspace-response.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';
import { WorkspaceDto } from './dtos/workspace.dto';
import { UpdateWorkspaceRequestDto } from './dtos/update-workspace-request.dto';
import { WorkspaceAccessGuard } from 'src/shared/guards/workspace-access.guard';
import { WorkspaceRoles } from 'src/shared/decorators/workspace-roles.decorator';

@ApiTags('Workspace')
@Controller('api/workspaces')
export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  @ApiOperation({ summary: 'Create Workspace' })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: CreateWorkspaceResponseDto,
  })
  @UseGuards(JwtAccessGuard)
  @Post()
  @HttpCode(HttpStatus.OK)
  async createWorkspace(
    @Req() req: Request,
    @Body() dto: CreateWorkspaceRequestDto,
  ): Promise<ApiResponseDto<CreateWorkspaceResponseDto>> {
    const user = req.user as any;
    const result = await this.workspaceService.createWorkspace(
      user.userId,
      dto,
    );
    return { data: result };
  }

  @ApiOperation({ summary: 'Get User Workspaces' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceDto,
  })
  @UseGuards(JwtAccessGuard)
  @Get()
  @HttpCode(HttpStatus.OK)
  async getWorkspaces(
    @Req() req: Request,
  ): Promise<ApiResponseDto<WorkspaceDto[]>> {
    const user = req.user as any;
    const result = await this.workspaceService.getWorkspaces(user.userId);
    return { data: result };
  }

  @ApiOperation({ summary: 'Get Workspace Detail' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceDto,
  })
  @UseGuards(JwtAccessGuard)
  @Get('/:workspaceId')
  @HttpCode(HttpStatus.OK)
  async getWorkspace(
    @Req() req: Request,
    @Param('workspaceId') workspaceId: string,
  ): Promise<ApiResponseDto<WorkspaceDto>> {
    const user = req.user as any;
    const result = await this.workspaceService.getWorkspace(
      user.userId,
      workspaceId,
    );
    return { data: result };
  }

  @ApiOperation({ summary: 'Update Workspace Name' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WorkspaceDto,
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @WorkspaceRoles('owner', 'admin')
  @Patch('/:workspaceId')
  @HttpCode(HttpStatus.OK)
  async updateWorkspaceName(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: UpdateWorkspaceRequestDto,
  ): Promise<ApiResponseDto<WorkspaceDto>> {
    const result = await this.workspaceService.updateWorkspaceName(
      workspaceId,
      dto,
    );
    return { data: result };
  }

  @ApiOperation({ summary: 'Delete Workspace' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: 'string',
  })
  @UseGuards(JwtAccessGuard, WorkspaceAccessGuard)
  @WorkspaceRoles('owner')
  @Delete('/:workspaceId')
  @HttpCode(HttpStatus.OK)
  async deleteWorkspace(
    @Param('workspaceId') workspaceId: string,
  ): Promise<ApiResponseDto<string>> {
    await this.workspaceService.deleteWorkspace(workspaceId);
    return { data: 'OK' };
  }
}
