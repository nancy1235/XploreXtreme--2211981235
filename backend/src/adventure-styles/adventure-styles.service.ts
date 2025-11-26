import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdventureStyleDto, UpdateAdventureStyleDto } from './dto/adventure-style.dto';

@Injectable()
export class AdventureStylesService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateAdventureStyleDto) {
    return this.prisma.adventureStyle.create({
      data: createDto,
    });
  }

  async findAll(isActive?: boolean) {
    const where = isActive !== undefined ? { isActive } : {};
    return this.prisma.adventureStyle.findMany({
      where,
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: number) {
    const style = await this.prisma.adventureStyle.findUnique({
      where: { id },
    });

    if (!style) {
      throw new NotFoundException(`Adventure style with ID ${id} not found`);
    }

    return style;
  }

  async update(id: number, updateDto: UpdateAdventureStyleDto) {
    try {
      return await this.prisma.adventureStyle.update({
        where: { id },
        data: updateDto,
      });
    } catch (error) {
      throw new NotFoundException(`Adventure style with ID ${id} not found`);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.adventureStyle.delete({
        where: { id },
      });
    } catch (error) {
      throw new NotFoundException(`Adventure style with ID ${id} not found`);
    }
  }
}
