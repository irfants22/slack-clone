import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { IndexController } from './modules/index/index.controller';
import { IndexService } from './modules/index/index.service';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [IndexController],
  providers: [IndexService],
})
export class AppModule {}
