import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { Role, type AuthenticatedUser } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import { HideDto, ReasonDto, parseResourceId } from '../violations/violations.dto';
import { CreateReviewDto, ListingReviewDto } from './reviews.dto';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Roles(Role.Student)
  @Get('reviews/mine')
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.reviews.mine(user.id);
  }

  @Roles(Role.Student)
  @Post('reviews')
  submit(@CurrentUser() user: AuthenticatedUser, @Body() body: ListingReviewDto) {
    return this.reviews.create(user.id, parseResourceId(body.listingId), body);
  }

  @Roles(Role.Student)
  @Patch('reviews')
  edit(@CurrentUser() user: AuthenticatedUser, @Body() body: ListingReviewDto) {
    return this.reviews.edit(user.id, parseResourceId(body.listingId), body);
  }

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
  @Patch('admin/reviews/:id')
  hideReview(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: HideDto) {
    return this.reviews.hide(user.id, parseResourceId(id), body.reason);
  }

  @Roles(Role.Admin)
  @Post('admin/reviews/:reviewId/hide')
  hide(@CurrentUser() user: AuthenticatedUser, @Param('reviewId') id: string, @Body() body: ReasonDto) {
    return this.reviews.hide(user.id, parseResourceId(id), body.reason);
  }
}
