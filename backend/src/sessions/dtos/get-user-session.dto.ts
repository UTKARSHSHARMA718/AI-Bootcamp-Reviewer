import { SYSTEM_MODE } from "@prisma/client";
import { IsEnum } from "class-validator";

export class GetUserSessionDto {
    @IsEnum(SYSTEM_MODE)
    mode: SYSTEM_MODE
}