import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';

import { ViolationsModule } from './violations/violations.module';

import { ReviewsModule } from './reviews/reviews.module';

@Module({ imports: [AuthModule, ListingsModule, ViolationsModule, ReviewsModule] })
export class AppModule {}
