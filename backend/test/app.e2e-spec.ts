/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / should return Hello World!', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('Auth flow', () => {
    // Use a unique email per test run to avoid clashes
    const email = `user_${Date.now()}@test.local`;
    const password = 'TestPass123!';
    const name = 'Test User';
    let accessToken: string;

    interface AuthResponse {
      access_token: string;
      user: { email: string; id: number; name: string; role: string };
    }

    it('POST /auth/register should create user and return JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password, name })
        .expect(201);
      const body = res.body as AuthResponse; // explicit cast for lint safety
      expect(body).toHaveProperty('access_token');
      expect(body.user.email).toBe(email);
      accessToken = body.access_token;
    });

    it('POST /auth/register duplicate should return 400', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password, name })
        .expect(400);
    });

    it('POST /auth/login should succeed and return JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200); // adjusted after adding @HttpCode(200) on login
      expect(res.body as AuthResponse).toHaveProperty('access_token');
    });

    it('POST /auth/login wrong password should return 401', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'WrongPassword!' })
        .expect(401);
    });

    it('GET /auth/profile without token should return 401', async () => {
      await request(app.getHttpServer()).get('/auth/profile').expect(401);
    });

    it('GET /auth/profile with token should return user profile', async () => {
      const res = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
      const body = res.body as {
        email: string;
        id: number;
        name: string;
        role: string;
      };
      expect(body.email).toBe(email);
      expect(body).not.toHaveProperty('password');
    });
  });
});
