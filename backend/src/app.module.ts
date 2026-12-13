import { ChatController } from './chat/chat.controller';
import { ChatService } from './chat/chat.service';
import { PrismaService } from './database/prisma.service';
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';

import { ViolationsModule } from './violations/violations.module';

import { ReviewsModule } from './reviews/reviews.module';

import { StatsModule } from './stats/stats.module';

@Module({ controllers: [ChatController], providers: [ChatService, PrismaService], imports: [AuthModule, ListingsModule, ViolationsModule, ReviewsModule, StatsModule] })
export class AppModule {}
