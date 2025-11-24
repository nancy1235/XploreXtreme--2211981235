import { Controller, Patch, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Promote a user to ADMIN (requires existing ADMIN)
  @Patch(':id/promote')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async promote(@Param('id') id: string) {
    return this.usersService.promoteToAdmin(Number(id));
  }
}
