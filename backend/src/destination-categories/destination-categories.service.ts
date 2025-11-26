import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDestinationCategoryDto,
  UpdateDestinationCategoryDto,
} from './dto/destination-category.dto';
import { DestinationType } from '@prisma/client';

@Injectable()
export class DestinationCategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDestinationCategoryDto) {
    return this.prisma.destinationCategory.create({ data: dto });
  }

  async findAll(type?: DestinationType, isActive?: boolean) {
    return this.prisma.destinationCategory.findMany({
      where: {
        ...(type && { type }),
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: [{ type: 'asc' }, { order: 'asc' }],
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.destinationCategory.findUnique({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException(
        `Destination category with ID ${id} not found`,
      );
    }
    return category;
  }

  async update(id: number, dto: UpdateDestinationCategoryDto) {
    await this.findOne(id);
    return this.prisma.destinationCategory.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.destinationCategory.delete({
      where: { id },
    });
  }
}
