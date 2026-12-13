import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';

import { ViolationsModule } from './violations/violations.module';

@Module({ imports: [AuthModule, ListingsModule, ViolationsModule] })
export class AppModule {}
