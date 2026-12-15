import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { IndexController } from './modules/index/index.controller';
import { IndexService } from './modules/index/index.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { WorkspaceModule } from './modules/workspace/workspace.module';
import { WorkspaceMemberModule } from './modules/workspace-member/workspace-member.module';
import { ConversationModule } from './modules/conversation/conversation.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UserModule,
    WorkspaceModule,
    WorkspaceMemberModule,
    ConversationModule,
  ],
  controllers: [IndexController],
  providers: [IndexService],
})
export class AppModule {}
