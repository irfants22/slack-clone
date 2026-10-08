import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { IndexController } from './modules/index/index.controller';
import { IndexService } from './modules/index/index.service';

@Module({
  imports: [PrismaModule],
  controllers: [IndexController],
  providers: [IndexService],
})
export class AppModule {}
