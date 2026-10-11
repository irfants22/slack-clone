import { RegisterResponseDto } from './register-response.dto';

export type Tokens = {
  accessToken: string;
  refreshToken: string;
};

export class LoginResponseDto {
  user!: RegisterResponseDto;
  tokens!: Tokens;
}
