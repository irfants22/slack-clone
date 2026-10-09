import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiResponse } from 'src/shared/interfaces/api-response.interface';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { RegisterResponseDto } from './dtos/register-response.dto';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(201)
  async register(
    @Body() registerDto: RegisterRequestDto,
  ): Promise<ApiResponse<RegisterResponseDto>> {
    const result = await this.authService.register(registerDto);
    return {
      data: result,
    };
  }
}
