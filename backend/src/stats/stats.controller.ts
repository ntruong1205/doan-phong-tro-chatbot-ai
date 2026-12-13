import { Controller, Get, Query } from '@nestjs/common';
import { Role } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import { StatsQueryDto } from './stats.dto';
import { StatsService } from './stats.service';

@Controller(['admin/stats', 'admin/analytics'])
@Roles(Role.Admin)
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  get(@Query() query: StatsQueryDto) {
    return this.stats.get(new Date(query.from), new Date(query.to));
  }
}
