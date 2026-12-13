import { Module } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ReportsController, ViolationsController } from './violations.controller';
import { ViolationsService } from './violations.service';

@Module({ controllers: [ViolationsController, ReportsController], providers: [PrismaService, ViolationsService] })
export class ViolationsModule {}
