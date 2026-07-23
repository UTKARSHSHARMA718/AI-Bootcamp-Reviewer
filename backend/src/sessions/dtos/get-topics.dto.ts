import { SYSTEM_MODE } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class GetTopicsDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize: number;

  @IsOptional()
  @IsEnum(SYSTEM_MODE)
  mode?: SYSTEM_MODE;
}
