import { SessionStatus, SYSTEM_MODE } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class GetSessionsDto {
  @IsOptional()
  @IsEnum(SYSTEM_MODE)
  mode?: SYSTEM_MODE;

  @IsOptional()
  @IsEnum(SessionStatus)
  status?: SessionStatus;
}
