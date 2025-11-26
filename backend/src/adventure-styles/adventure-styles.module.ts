import { Module } from '@nestjs/common';
import { AdventureStylesService } from './adventure-styles.service';
import { AdventureStylesController } from './adventure-styles.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AdventureStylesController],
  providers: [AdventureStylesService],
})
export class AdventureStylesModule {}
