import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { Role, type AuthenticatedUser } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import { ReasonDto, parseResourceId } from '../violations/violations.dto';
import { CreateReviewDto } from './reviews.dto';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get('listings/:listingId/reviews')
  list(@Param('listingId') id: string) {
    return this.reviews.list(parseResourceId(id));
  }

  @Roles(Role.Student)
  @Post('listings/:listingId/reviews')
  create(@CurrentUser() user: AuthenticatedUser, @Param('listingId') id: string, @Body() body: CreateReviewDto) {
    return this.reviews.create(user.id, parseResourceId(id), body);
  }

  @Roles(Role.Admin)
  @Post('admin/reviews/:reviewId/hide')
  hide(@CurrentUser() user: AuthenticatedUser, @Param('reviewId') id: string, @Body() body: ReasonDto) {
    return this.reviews.hide(user.id, parseResourceId(id), body.reason);
  }
}
