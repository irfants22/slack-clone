import { RegisterResponseDto } from './register-response.dto';

export class LoginResponseDto {
  user!: RegisterResponseDto;
  accessToken!: string;
  expiresAt!: Date;
}
