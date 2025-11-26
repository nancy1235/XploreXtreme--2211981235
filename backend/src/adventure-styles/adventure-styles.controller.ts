import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { AdventureStylesService } from './adventure-styles.service';
import { CreateAdventureStyleDto, UpdateAdventureStyleDto } from './dto/adventure-style.dto';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('Adventure Styles')
@Controller('adventure-styles')
export class AdventureStylesController {
  constructor(private readonly adventureStylesService: AdventureStylesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new adventure style' })
  @ApiResponse({ status: 201, description: 'Adventure style created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  create(@Body() createDto: CreateAdventureStyleDto) {
    return this.adventureStylesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all adventure styles' })
  @ApiResponse({ status: 200, description: 'Adventure styles retrieved successfully' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  findAll(@Query('isActive') isActive?: string) {
    const isActiveBool = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
    return this.adventureStylesService.findAll(isActiveBool);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get adventure style by ID' })
  @ApiResponse({ status: 200, description: 'Adventure style retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Adventure style not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.adventureStylesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update adventure style' })
  @ApiResponse({ status: 200, description: 'Adventure style updated successfully' })
  @ApiResponse({ status: 404, description: 'Adventure style not found' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateAdventureStyleDto,
  ) {
    return this.adventureStylesService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete adventure style' })
  @ApiResponse({ status: 200, description: 'Adventure style deleted successfully' })
  @ApiResponse({ status: 404, description: 'Adventure style not found' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.adventureStylesService.remove(id);
  }
}
