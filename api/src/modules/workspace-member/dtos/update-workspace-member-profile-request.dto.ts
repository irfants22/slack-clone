import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUrl, Length, Matches } from 'class-validator';

export class UpdateWorkspaceMemberProfileRequest {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLocaleLowerCase() : value,
  )
  @IsString()
  @Length(3, 25)
  @Matches(/^[a-z0-9]+([._-][a-z0-9]+)*$/, {
    message:
      'username can only be lowercase letters, numbers, periods, underscores, or hyphens',
  })
  username?: string | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  avatarUrl?: string | null;
}
