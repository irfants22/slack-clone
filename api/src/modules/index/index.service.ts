import { Injectable } from '@nestjs/common';

@Injectable()
export class IndexService {
  async getIndex() {
    return {
      status: 'OK',
      message: 'Welcome to Slack-Clone API!',
      Documentation: 'http://localhost:4000/docs',
    };
  }
}
