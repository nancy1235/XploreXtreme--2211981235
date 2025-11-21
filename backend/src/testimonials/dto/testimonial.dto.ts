import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsPositive,
  IsString,
  IsNotEmpty,
  Min,
  Max,
} from 'class-validator';

export class CreateTestimonialDto {
  @ApiProperty({ example: 1, description: 'Activity ID' })
  @IsInt()
  @IsPositive()
  activityId: number;

  @ApiProperty({ example: 5, description: 'Rating (1-5)' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    example: 'Amazing experience!',
    description: 'Testimonial comment',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;
}
