import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role, type AuthenticatedUser } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import { ReasonDto, parseResourceId } from './violations.dto';
import { ViolationsService } from './violations.service';

@Controller('admin')
@Roles(Role.Admin)
export class ViolationsController {
  constructor(private readonly violations: ViolationsService) {}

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
