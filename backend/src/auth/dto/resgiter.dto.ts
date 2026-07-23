import {
  SYSTEM_MODE,
} from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class RegisterUserDto {
  @IsEmail()
  @Length(5, 255)
  email: string;

  @IsMongoId({ each: true })
  profileIds: string[];

  @IsNumber()
  @Min(0)
  @Max(50)
  yoe: number;

  @IsEnum(SYSTEM_MODE, { each: true })
  modes: SYSTEM_MODE[];

  @IsOptional()
  @Length(2, 255)
  @IsString()
  name: string;
}
