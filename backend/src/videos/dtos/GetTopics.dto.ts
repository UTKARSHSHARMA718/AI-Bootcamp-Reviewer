import { IsNumber, Max, Min } from 'class-validator';

export class GetTopicsDto {
  @IsNumber()
  @Max(100)
  @Min(1)
  page: number = 1;

  @IsNumber()
  @Max(100)
  @Min(1)
  pageSize: number = 10;
}
