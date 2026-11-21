import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateWorkspaceMemberRequestDto {
  @ApiProperty({ example: 'jhondoe@mail.com', format: 'email' })
  @IsEmail({}, { message: 'Invalid email address format' })
  @IsNotEmpty({ message: 'The email address cannot be empty' })
  email!: string;
}
