import { SYSTEM_MODE } from "@prisma/client";
import { IsEnum } from "class-validator";

export class BulkUploadPdfDto {
  @IsEnum(SYSTEM_MODE)
  mode: SYSTEM_MODE
}