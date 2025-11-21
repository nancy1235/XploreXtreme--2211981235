import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsUrl,
} from 'class-validator';
import { ActivityCategory } from '@prisma/client';

export class CreateActivityDto {
  @ApiProperty({ example: 'Paragliding Adventure' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    example:
      'Experience the ultimate freedom of flight with panoramic views from 8,000 feet',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ enum: ActivityCategory, example: 'ADVENTURE' })
  @IsEnum(ActivityCategory)
  category!: ActivityCategory;

  @ApiProperty({ example: '4999.00' })
  @IsNotEmpty()
  price!: number;

  @ApiProperty({ example: '2 hours' })
  @IsString()
  @IsNotEmpty()
  duration!: string;

  @ApiProperty({ example: 'Bir Billing, Himachal Pradesh' })
  @IsString()
  @IsNotEmpty()
  location!: string;

  @ApiProperty({ example: 'https://example.com/paragliding.jpg' })
  @IsUrl()
  @IsNotEmpty()
  imageUrl!: string;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateActivityDto {
  @ApiProperty({ example: 'Paragliding Adventure', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ActivityCategory, required: false })
  @IsEnum(ActivityCategory)
  @IsOptional()
  category?: ActivityCategory;

  @ApiProperty({ required: false })
  @IsOptional()
  price?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  duration?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
