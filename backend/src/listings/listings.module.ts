import { MediaController } from './media.controller';
import { Module } from '@nestjs/common';
import { ListingDiscoveryController, ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { PrismaService } from '../database/prisma.service';

@Module({ exports: [ListingsService], controllers: [MediaController, ListingsController, ListingDiscoveryController], providers: [ListingsService, PrismaService] })
export class ListingsModule {}
