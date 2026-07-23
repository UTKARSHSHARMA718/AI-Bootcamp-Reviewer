import { SYSTEM_MODE } from '@prisma/client';
import { IsEnum, IsString, Length } from 'class-validator';

export class CreateTopicDto {
  @IsString()
  @Length(1, 255)
  title: string;

  @IsEnum(SYSTEM_MODE)
  type: SYSTEM_MODE;
}
