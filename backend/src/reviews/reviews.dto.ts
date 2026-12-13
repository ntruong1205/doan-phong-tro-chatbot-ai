import { Transform } from 'class-transformer';
import { IsInt, Matches, IsString, Length, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 2000)
  comment!: string;
}

export class ListingReviewDto extends CreateReviewDto {
  @IsString()
  @Matches(/^[1-9][0-9]{0,18}$/)
  listingId!: string;
}
