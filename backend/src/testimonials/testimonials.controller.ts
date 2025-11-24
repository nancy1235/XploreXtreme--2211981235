import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query,
  Patch,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TestimonialsService } from './testimonials.service';
import { CreateTestimonialDto } from './dto/testimonial.dto';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@ApiTags('Testimonials')
@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonialsService: TestimonialsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a testimonial (requires completed booking)',
  })
  @ApiResponse({ status: 201, description: 'Testimonial created successfully' })
  @ApiResponse({ status: 400, description: 'No completed booking found' })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  create(
    @Body() createTestimonialDto: CreateTestimonialDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.testimonialsService.create(req.user.id, createTestimonialDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all testimonials' })
  @ApiResponse({
    status: 200,
    description: 'Testimonials retrieved successfully',
  })
  @ApiQuery({ name: 'isApproved', required: false, type: Boolean })
  findAll(@Query('isApproved') isApproved?: string) {
    const isApprovedBool =
      isApproved === 'true' ? true : isApproved === 'false' ? false : undefined;
    return this.testimonialsService.findAll(isApprovedBool);
  }

  @Get('activity/:activityId')
  @ApiOperation({ summary: 'Get testimonials for a specific activity' })
  @ApiResponse({ status: 200, description: 'Activity testimonials retrieved' })
  findByActivity(@Param('activityId', ParseIntPipe) activityId: number) {
    return this.testimonialsService.findByActivity(activityId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get testimonial by ID' })
  @ApiResponse({
    status: 200,
    description: 'Testimonial retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.testimonialsService.findOne(id);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve a testimonial (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Testimonial approved successfully',
  })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.testimonialsService.approve(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a testimonial' })
  @ApiResponse({ status: 200, description: 'Testimonial deleted successfully' })
  @ApiResponse({ status: 404, description: 'Testimonial not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.testimonialsService.remove(id);
  }
}
