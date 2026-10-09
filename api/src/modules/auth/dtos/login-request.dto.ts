import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginRequestDto {
  @IsEmail({}, { message: 'Invalid email address format' })
  @IsNotEmpty({ message: 'The email address cannot be empty' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'The password cannot be empty' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string;
}
