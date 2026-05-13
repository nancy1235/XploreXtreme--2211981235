import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsPositive,
  IsDateString,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { BookingStatus } from '@prisma/client';

export class CreateBookingDto {
  @ApiProperty({ example: 1, description: 'Activity ID' })
  @IsInt()
  @IsPositive()
  activityId: number;

  @ApiProperty({
    example: '2024-12-25T10:00:00Z',
    description: 'Booking date and time',
  })
  @IsDateString()
  bookingDate: string;

  @ApiProperty({ example: 2, description: 'Number of participants' })
  @IsInt()
  @IsPositive()
  participants: number;
}

export class UpdateBookingDto {
  @ApiProperty({ example: '2024-12-26T10:00:00Z', required: false })
  @IsOptional()
  @IsDateString()
  bookingDate?: string; 

  @ApiProperty({ example: 3, required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  participants?: number;

  @ApiProperty({ enum: BookingStatus, required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
