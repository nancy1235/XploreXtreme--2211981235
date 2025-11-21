import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { AuthenticatedUser } from './interfaces/authenticated-request.interface';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<AuthenticatedUser | null> {
    console.log('🔍 validateUser called with:', { email, password });
    const user = await this.usersService.findByEmail(email);
    console.log('👤 Found user:', user ? 'YES' : 'NO');
    if (user && (await bcrypt.compare(password, user.password))) {
      console.log('✅ Password valid: YES');
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...result } = user;
      return result;
    }
    console.log('❌ Invalid credentials');
    return null;
  }

  login(user: AuthenticatedUser) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async register(name: string, email: string, password: string) {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      // Use a proper HTTP exception so e2e tests and clients get a 400 status
      throw new BadRequestException('User already exists');
    }

    const user = await this.usersService.create(email, password, name);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;
    return this.login(userWithoutPassword);
  }
}
