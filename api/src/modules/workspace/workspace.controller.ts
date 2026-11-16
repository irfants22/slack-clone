import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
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
}
