interface Paging {
  size: number;
  totalPage: number;
  currentPage: number;
}

export interface ApiResponse<T = any> {
  data?: T;
  errors?: any;
  pagination?: Paging;
}
