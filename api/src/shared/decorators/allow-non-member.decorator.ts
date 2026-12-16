import { SetMetadata } from '@nestjs/common';

export const ALLOW_NON_MEMBER_KEY = 'allow_non_member';

export const AllowNonMember = (allow = true) => {
  return SetMetadata(ALLOW_NON_MEMBER_KEY, allow);
};
