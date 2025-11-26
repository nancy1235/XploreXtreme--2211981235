import { Module } from '@nestjs/common';
import { DestinationCategoriesService } from './destination-categories.service';
import { DestinationCategoriesController } from './destination-categories.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DestinationCategoriesController],
  providers: [DestinationCategoriesService],
})
export class DestinationCategoriesModule {}
