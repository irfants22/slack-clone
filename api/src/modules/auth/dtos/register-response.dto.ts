export class RegisterResponseDto {
  id!: string;
  name!: string;
  email!: string;
  status?: string | null;
  lastActiveAt?: Date | null;
  createdAt!: Date;
  updatedAt!: Date;
}
