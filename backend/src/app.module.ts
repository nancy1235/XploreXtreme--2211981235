import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ActivitiesModule } from './activities/activities.module';
import { BookingsModule } from './bookings/bookings.module';
import { TestimonialsModule } from './testimonials/testimonials.module';
import { AdventureStylesModule } from './adventure-styles/adventure-styles.module';
import { DestinationCategoriesModule } from './destination-categories/destination-categories.module';
import { RegionsModule } from './regions/regions.module';
import { ContactModule } from './contact/contact.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Makes config available globally
      envFilePath: '.env', // Path to .env file
    }),
    AuthModule,
    UsersModule,
    ActivitiesModule,
    BookingsModule,
    TestimonialsModule,
    AdventureStylesModule,
    DestinationCategoriesModule,
    RegionsModule,
    ContactModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
