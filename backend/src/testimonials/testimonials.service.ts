import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestimonialDto } from './dto/testimonial.dto';

@Injectable()
export class TestimonialsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, createTestimonialDto: CreateTestimonialDto) {
    const activity = await this.prisma.activity.findUnique({
      where: { id: createTestimonialDto.activityId },
    });

    if (!activity) {
      throw new NotFoundException(
        `Activity with ID ${createTestimonialDto.activityId} not found`,
      );
    }

    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        userId,
        activityId: createTestimonialDto.activityId,
        status: 'COMPLETED',
      },
    });

    if (!existingBooking) {
      throw new BadRequestException(
        'You can only review activities you have completed',
      );
    }

    return this.prisma.testimonial.create({
      data: {
        userId,
        activityId: createTestimonialDto.activityId,
        rating: createTestimonialDto.rating,
        comment: createTestimonialDto.comment,
        isApproved: false,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        activity: true,
      },
    });
  }

  async findAll(isApproved?: boolean) {
    return this.prisma.testimonial.findMany({
      where: {
        ...(isApproved !== undefined && { isApproved }),
      },
      include: {
        user: { select: { id: true, name: true } },
        activity: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByActivity(activityId: number, isApproved = true) {
    return this.prisma.testimonial.findMany({
      where: {
        activityId,
        isApproved,
      },
      include: {
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const testimonial = await this.prisma.testimonial.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        activity: true,
      },
    });

    if (!testimonial) {
      throw new NotFoundException(`Testimonial with ID ${id} not found`);
    }

    return testimonial;
  }

  async approve(id: number) {
    await this.findOne(id);

    return this.prisma.testimonial.update({
      where: { id },
      data: { isApproved: true },
      include: {
        user: { select: { id: true, name: true } },
        activity: { select: { id: true, title: true } },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.testimonial.delete({
      where: { id },
    });
  }
}
