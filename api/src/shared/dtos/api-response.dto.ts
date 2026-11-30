export class PagingDto {
  size!: number;
  totalPage!: number;
  currentPage!: number;
}

export class MetaDto {
  hasMore!: boolean;
  nextCursor?: string | null;
}

export class ApiResponseDto<T = any> {
  data?: T;
  errors?: any;
  pagination?: PagingDto;
  meta?: MetaDto;
}
