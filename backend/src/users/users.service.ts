import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async create(email: string, password: string, name: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(password, 10);
    // Auto-create first registered user as ADMIN if none exists yet
    const adminCount = await this.prisma.user.count({
      where: { role: 'ADMIN' },
    });
    const assignedRole = adminCount === 0 ? 'ADMIN' : 'CUSTOMER';
    return this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: assignedRole,
      },
    });
  }

  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async promoteToAdmin(id: number): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { role: 'ADMIN' },
    });
  }
}
