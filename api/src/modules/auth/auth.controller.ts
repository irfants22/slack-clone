import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { RegisterResponseDto } from './dtos/register-response.dto';
import { LoginRequestDto } from './dtos/login-request.dto';
import { AccessTokenDto, LoginResponseDto } from './dtos/login-response.dto';
import { type Request, type Response } from 'express';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { ApiSuccessResponse } from 'src/shared/decorators/api-success-response.decorator';

const SET_COOKIE_HEADER = {
  'Set-Cookie': {
    description: 'Saves the refresh token into a cookie',
    schema: { type: 'string', example: 'refreshToken=eyJhbGci...; HttpOnly' },
  },
};

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Register' })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    model: RegisterResponseDto,
  })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() registerDto: RegisterRequestDto,
  ): Promise<ApiResponseDto<RegisterResponseDto>> {
    const result = await this.authService.register(registerDto);
    return { data: result };
  }

  @ApiOperation({ summary: 'Log In' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: LoginResponseDto,
    headers: SET_COOKIE_HEADER,
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginRequestDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponseDto<LoginResponseDto>> {
    const result = await this.authService.login(loginDto);

    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { data: result };
  }

  @ApiOperation({ summary: 'Refresh Token' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: AccessTokenDto,
    headers: SET_COOKIE_HEADER,
  })
  @ApiCookieAuth()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponseDto<AccessTokenDto>> {
    const user = req.user as any;
    const result = await this.authService.refreshToken(
      user.sessionId,
      user.refreshToken,
    );

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { data: { accessToken: result.accessToken } };
  }

  @ApiOperation({ summary: 'Log Out' })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: 'boolean',
  })
  @ApiCookieAuth()
  @UseGuards(JwtRefreshGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponseDto<boolean>> {
    const user = req.user as any;
    const result = await this.authService.logout(user.sessionId);

    res.clearCookie('refreshToken');

    return { data: result };
  }
}
