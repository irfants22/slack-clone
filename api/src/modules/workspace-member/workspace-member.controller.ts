import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { WorkspaceMemberService } from './workspace-member.service';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { CreateWorkspaceMemberRequestDto } from './dtos/create-workspace-member-request.dto';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { WorkspaceMemberDto } from './dtos/workspace-member.dto';
import { type Request } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';

@ApiTags('Workspace Member')
@Controller('api/workspace/:workspaceId/members')
export class WorkspaceMemberController {
  constructor(private workspaceMemberService: WorkspaceMemberService) {}

  @ApiOperation({ summary: 'Create Workspace Member' })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: WorkspaceMemberDto,
  })
  @UseGuards(JwtAccessGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createWorkspaceMember(
    @Req() req: Request,
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateWorkspaceMemberRequestDto,
  ): Promise<ApiResponseDto<WorkspaceMemberDto>> {
    const user = req.user as any;
    const result = await this.workspaceMemberService.createWorkspaceMember(
      user.userId,
      workspaceId,
      dto,
    );
    return { data: result };
  }
}
