import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsInt,
} from 'class-validator';
import { DestinationType } from '@prisma/client';

export class CreateDestinationCategoryDto {
  @ApiProperty({ enum: DestinationType, example: 'ENVIRONMENT' })
  @IsEnum(DestinationType)
  type!: DestinationType;

  @ApiProperty({ example: 'Mountains' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Hikes, climbs, alpine adventures.' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  order!: number;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateDestinationCategoryDto {
  @ApiProperty({ enum: DestinationType, required: false })
  @IsEnum(DestinationType)
  @IsOptional()
  type?: DestinationType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  order?: number;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
