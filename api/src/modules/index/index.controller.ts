import { Controller, Get, HttpCode } from '@nestjs/common';
import { IndexService } from './index.service';

@Controller('/')
export class IndexController {
  constructor(private indexService: IndexService) {}

  @Get()
  @HttpCode(200)
  async getIndex() {
    return this.indexService.getIndex();
  }
}
