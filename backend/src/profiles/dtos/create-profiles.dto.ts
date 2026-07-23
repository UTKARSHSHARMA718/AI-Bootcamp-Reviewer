import { EvaluationCriteria } from '@prisma/client';
import { IsEnum, IsString, Length } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  @Length(1, 255)
  title: string;

  @IsEnum(EvaluationCriteria)
  evaluationCriteria: EvaluationCriteria;
}
