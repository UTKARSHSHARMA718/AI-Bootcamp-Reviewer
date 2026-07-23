import { IsNumber, Max, Min } from 'class-validator';

export class GetProfilesDto {
  @IsNumber()
  @Min(1)
  page: number;

  @IsNumber()
  @Min(1)
  @Max(100)
  perPage: number;
}
