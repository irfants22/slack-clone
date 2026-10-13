export class PagingDto {
  size!: number;
  totalPage!: number;
  currentPage!: number;
}

export class ApiResponseDto<T = any> {
  data?: T;
  errors?: any;
  pagination?: PagingDto;
}
