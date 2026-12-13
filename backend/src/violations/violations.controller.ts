import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role, type AuthenticatedUser } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import { ChangeReportStatusDto, CreateReportDto, PageDto, ReasonDto, ReportQueryDto, parseResourceId } from './violations.dto';
import { ViolationsService } from './violations.service';

@Controller('reports')
@Roles(Role.Student)
export class ReportsController {
  constructor(private readonly violations: ViolationsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() input: CreateReportDto) {
    return this.violations.createReport(user.id, input.targetType, parseResourceId(input.targetId), input.reason);
  }
}

@Controller('admin')
@Roles(Role.Admin)
export class ViolationsController {
  constructor(private readonly violations: ViolationsService) {}

  @Get('reports')
  reports(@Query() query: ReportQueryDto) {
    return this.violations.listReports(query);
  }

  @Patch('reports/:reportId/status')
  changeStatus(@CurrentUser() user: AuthenticatedUser, @Param('reportId') id: string, @Body() input: ChangeReportStatusDto) {
    return this.violations.changeReportStatus(user.id, parseResourceId(id), input.status, input.reason);
  }

  @Get('handling-log')
  handlingLog(@Query() query: PageDto) {
    return this.violations.listHandlingLog(query);
  }

  @Get('accounts')
  accounts(@Query() query: PageDto) {
    return this.violations.listAccounts(query);
  }

  @Get('listings')
  listings(@Query() query: PageDto) {
    return this.violations.listListings(query);
  }

  @Get('reviews')
  reviews(@Query() query: PageDto) {
    return this.violations.listReviews(query);
  }

  @Post('accounts/:accountId/lock')
  lock(@CurrentUser() user: AuthenticatedUser, @Param('accountId', ParseUUIDPipe) id: string, @Body() input: ReasonDto) {
    return this.violations.setAccountLock(user.id, id, input.reason, true);
  }

  @Post('accounts/:accountId/unlock')
  unlock(@CurrentUser() user: AuthenticatedUser, @Param('accountId', ParseUUIDPipe) id: string, @Body() input: ReasonDto) {
    return this.violations.setAccountLock(user.id, id, input.reason, false);
  }

  @Post('listings/:listingId/hide')
  hideListing(@CurrentUser() user: AuthenticatedUser, @Param('listingId') id: string, @Body() input: ReasonDto) {
    return this.violations.hideListing(user.id, parseResourceId(id), input.reason);
  }
}
