import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAccessGuard } from '../auth/guards/jwt-access.guard';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { UserDto } from './dtos/user.dto';
import { UserService } from './user.service';
import { type Request } from 'express';
import { SessionListDto } from './dtos/session.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';

@ApiTags('User')
@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: 'Get Current User' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: UserDto,
  })
  @UseGuards(JwtAccessGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  async getCurrentUser(@Req() req: Request): Promise<ApiResponseDto<UserDto>> {
    const user = req.user as any;
    const result = await this.userService.getCurrentUser(user.userId);
    return { data: result };
  }

  @ApiOperation({ summary: 'Get User Sessions' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: SessionListDto,
    isArray: true,
  })
  @UseGuards(JwtAccessGuard)
  @Get('me/sessions')
  @HttpCode(HttpStatus.OK)
  async getUserSessions(
    @Req() req: Request,
  ): Promise<ApiResponseDto<SessionListDto[]>> {
    const user = req.user as any;
    const result = await this.userService.getUserSessions(
      user.userId,
      user.sessionId,
    );
    return { data: result };
  }
}
