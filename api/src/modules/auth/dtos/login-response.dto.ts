import { ApiProperty } from '@nestjs/swagger';
import { RegisterResponseDto } from './register-response.dto';

export class Tokens {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken!: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  refreshToken!: string;
}

export class AccessTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken!: string;
}

export class LoginResponseDto {
  @ApiProperty({ type: () => RegisterResponseDto })
  user!: RegisterResponseDto;

  @ApiProperty({ type: () => Tokens })
  tokens!: Tokens;
}
