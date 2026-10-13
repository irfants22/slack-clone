import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginRequestDto {
  @ApiProperty({ example: 'jhondoe@mail.com', format: 'email' })
  @IsEmail({}, { message: 'Invalid email address format' })
  @IsNotEmpty({ message: 'The email address cannot be empty' })
  email!: string;

  @ApiProperty({ example: 'secret123', format: 'password' })
  @IsString()
  @IsNotEmpty({ message: 'The password cannot be empty' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string;
}
