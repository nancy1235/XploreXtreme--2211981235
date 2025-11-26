# Destination Categories Feature - Setup Instructions

## What's Been Done:

1. ✅ Created Prisma model `DestinationCategory` with enum `DestinationType` (ENVIRONMENT, DIFFICULTY, SEASONAL, POPULAR)
2. ✅ Created database migration
3. ✅ Seeded 13 destination categories (4 environment, 4 difficulty, 2 seasonal, 3 popular)
4. ✅ Created admin panel UI with table and modal
5. ✅ Created DTO files for backend API

## What Needs To Be Done (After Server Restart):

### Backend API Creation:

1. **Stop the backend server** (close the terminal or Ctrl+C)

2. **Regenerate Prisma Client:**
   ```powershell
   cd backend
   npx prisma generate
   ```

3. **Create the NestJS module:**
   ```powershell
   cd backend/src
   nest g module destination-categories
   nest g service destination-categories
   nest g controller destination-categories
   ```

4. **Update the files:**

   **destination-categories.service.ts:**
   ```typescript
   import { Injectable, NotFoundException } from '@nestjs/common';
   import { PrismaService } from '../prisma/prisma.service';
   import { CreateDestinationCategoryDto, UpdateDestinationCategoryDto } from './dto/destination-category.dto';
   import { DestinationType } from '@prisma/client';

   @Injectable()
   export class DestinationCategoriesService {
     constructor(private prisma: PrismaService) {}

     async create(dto: CreateDestinationCategoryDto) {
       return this.prisma.destinationCategory.create({ data: dto });
     }

     async findAll(type?: DestinationType, isActive?: boolean) {
       return this.prisma.destinationCategory.findMany({
         where: {
           ...(type && { type }),
           ...(isActive !== undefined && { isActive }),
         },
         orderBy: [{ type: 'asc' }, { order: 'asc' }],
       });
     }

     async findOne(id: number) {
       const category = await this.prisma.destinationCategory.findUnique({
         where: { id },
       });
       if (!category) {
         throw new NotFoundException(`Destination category with ID ${id} not found`);
       }
       return category;
     }

     async update(id: number, dto: UpdateDestinationCategoryDto) {
       await this.findOne(id);
       return this.prisma.destinationCategory.update({
         where: { id },
         data: dto,
       });
     }

     async remove(id: number) {
       await this.findOne(id);
       return this.prisma.destinationCategory.delete({
         where: { id },
       });
     }
   }
   ```

   **destination-categories.controller.ts:**
   ```typescript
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
   import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
   import { DestinationCategoriesService } from './destination-categories.service';
   import { CreateDestinationCategoryDto, UpdateDestinationCategoryDto } from './dto/destination-category.dto';
   import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard';
   import { RolesGuard } from '../auth/guard/roles.guard';
   import { Roles } from '../auth/decorator/roles.decorator';
   import { DestinationType } from '@prisma/client';

   @ApiTags('Destination Categories')
   @Controller('destination-categories')
   export class DestinationCategoriesController {
     constructor(private readonly service: DestinationCategoriesService) {}

     @Post()
     @UseGuards(JwtAuthGuard, RolesGuard)
     @Roles('ADMIN')
     @ApiBearerAuth()
     @ApiOperation({ summary: 'Create destination category (Admin only)' })
     create(@Body() dto: CreateDestinationCategoryDto) {
       return this.service.create(dto);
     }

     @Get()
     @ApiOperation({ summary: 'Get all destination categories' })
     findAll(
       @Query('type') type?: DestinationType,
       @Query('isActive') isActive?: boolean,
     ) {
       return this.service.findAll(type, isActive);
     }

     @Get(':id')
     @ApiOperation({ summary: 'Get one destination category' })
     findOne(@Param('id', ParseIntPipe) id: number) {
       return this.service.findOne(id);
     }

     @Patch(':id')
     @UseGuards(JwtAuthGuard, RolesGuard)
     @Roles('ADMIN')
     @ApiBearerAuth()
     @ApiOperation({ summary: 'Update destination category (Admin only)' })
     update(
       @Param('id', ParseIntPipe) id: number,
       @Body() dto: UpdateDestinationCategoryDto,
     ) {
       return this.service.update(id, dto);
     }

     @Delete(':id')
     @UseGuards(JwtAuthGuard, RolesGuard)
     @Roles('ADMIN')
     @ApiBearerAuth()
     @ApiOperation({ summary: 'Delete destination category (Admin only)' })
     remove(@Param('id', ParseIntPipe) id: number) {
       return this.service.remove(id);
     }
   }
   ```

   **destination-categories.module.ts:**
   ```typescript
   import { Module } from '@nestjs/common';
   import { DestinationCategoriesService } from './destination-categories.service';
   import { DestinationCategoriesController } from './destination-categories.controller';
   import { PrismaModule } from '../prisma/prisma.module';

   @Module({
     imports: [PrismaModule],
     controllers: [DestinationCategoriesController],
     providers: [DestinationCategoriesService],
   })
   export class DestinationCategoriesModule {}
   ```

5. **Import module in app.module.ts:**
   ```typescript
   import { DestinationCategoriesModule } from './destination-categories/destination-categories.module';

   @Module({
     imports: [
       // ... other imports
       DestinationCategoriesModule,
     ],
   })
   ```

6. **Restart the server:**
   ```powershell
   npm run start:dev
   ```

### Frontend API Integration:

The JavaScript functions are already created in `admin-dashboard.js`. Just ensure the API endpoints are working.

## Testing:

1. Login to admin panel
2. Click "Destinations" in sidebar
3. You should see 13 categories
4. Click "Add New Category" to add more
5. Edit/Delete existing categories

## API Endpoints:

- GET `/destination-categories` - Get all (with optional ?type=ENVIRONMENT&isActive=true)
- GET `/destination-categories/:id` - Get one
- POST `/destination-categories` - Create (Admin only)
- PATCH `/destination-categories/:id` - Update (Admin only)
- DELETE `/destination-categories/:id` - Delete (Admin only)
