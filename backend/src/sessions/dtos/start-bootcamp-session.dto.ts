import { SYSTEM_MODE } from '@prisma/client';
import { ArrayMinSize, IsBoolean, IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';

export class StartBootcampSessionDto {
  @IsString({ each: true })
  @ArrayMinSize(0)
  @IsMongoId({ each: true })
  topicIds: string[];

  @IsEnum(SYSTEM_MODE)
  mode: SYSTEM_MODE

  @IsOptional()
  @IsBoolean()
  isSelectAll?: boolean;

  @IsMongoId()
  profileId: string;

  @IsMongoId()
  candidateId: string;
}
