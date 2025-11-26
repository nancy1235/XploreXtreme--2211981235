import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, IsBoolean, IsInt, IsOptional } from 'class-validator';

export class CreateAdventureStyleDto {
  @ApiProperty({ example: 'Solo Adventure' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Perfect for independent travelers seeking self-discovery.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'fas fa-user-astronaut' })
  @IsString()
  @IsNotEmpty()
  icon: string;

  @ApiProperty({ example: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' })
  @IsString()
  @IsNotEmpty()
  gradient: string;

  @ApiProperty({ example: ['Flexible itineraries', 'Personal growth focus'] })
  @IsArray()
  @IsString({ each: true })
  features: string[];

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAdventureStyleDto extends PartialType(CreateAdventureStyleDto) {}
