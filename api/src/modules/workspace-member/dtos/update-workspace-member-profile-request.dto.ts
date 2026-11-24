import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUrl, Length, Matches } from 'class-validator';

export class UpdateWorkspaceMemberProfileRequest {
  @ApiProperty({ example: 'jhondoe123' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLocaleLowerCase() : value,
  )
  @IsString()
  @Length(3, 25, {
    message: 'The username must be between 3 and 25 characters long',
  })
  @Matches(/^[a-z0-9]+([._-][a-z0-9]+)*$/, {
    message:
      'username can only be lowercase letters, numbers, periods, underscores, or hyphens',
  })
  username?: string | null;

  @ApiProperty({ example: 'https://www.avatar-url.com/' })
  @IsOptional()
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'The avatar URL must use the http or https protocol.' },
  )
  avatarUrl?: string | null;
}
