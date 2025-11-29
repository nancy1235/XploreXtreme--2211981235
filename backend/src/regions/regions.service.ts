import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRegionDto } from './dto/create-region.dto';
import { UpdateRegionDto } from './dto/update-region.dto';

@Injectable()
export class RegionsService {
  constructor(private prisma: PrismaService) {}

  create(data: CreateRegionDto) {
    return this.prisma.region.create({ data });
  }

  findAll(params: { isFeatured?: boolean } = {}) {
    const where: any = {};
    if (typeof params.isFeatured === 'boolean') where.isFeatured = params.isFeatured;
    return this.prisma.region.findMany({ where, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
  }

  findOne(id: number) {
    return this.prisma.region.findUnique({ where: { id } });
  }

  update(id: number, data: UpdateRegionDto) {
    return this.prisma.region.update({ where: { id }, data });
  }

  remove(id: number) {
    return this.prisma.region.delete({ where: { id } });
  }
}
