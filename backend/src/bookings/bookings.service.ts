import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto, UpdateBookingDto } from './dto/booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, createBookingDto: CreateBookingDto) {
    const activity = await this.prisma.activity.findUnique({
      where: { id: createBookingDto.activityId },
    });

    if (!activity) {
      throw new NotFoundException(
        `Activity with ID ${createBookingDto.activityId} not found`,
      );
    }

    if (!activity.isActive) {
      throw new BadRequestException('This activity is not currently available');
    }

    const totalAmount = Number(activity.price) * createBookingDto.participants;

    return this.prisma.booking.create({
      data: {
        userId,
        activityId: createBookingDto.activityId,
        bookingDate: new Date(createBookingDto.bookingDate),
        participants: createBookingDto.participants,
        totalAmount,
        status: BookingStatus.PENDING,
      },
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { activity: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async update(id: number, updateBookingDto: UpdateBookingDto) {
    await this.findOne(id);

    return this.prisma.booking.update({
      where: { id },
      data: {
        ...updateBookingDto,
        ...(updateBookingDto.bookingDate && {
          bookingDate: new Date(updateBookingDto.bookingDate),
        }),
      },
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async updateStatus(id: number, status: BookingStatus) {
    await this.findOne(id);

    return this.prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.booking.delete({
      where: { id },
    });
  }
}
