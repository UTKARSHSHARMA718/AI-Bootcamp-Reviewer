import { SYSTEM_MODE } from "@/common/types/system.types";
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  name: z.string().min(6, "Minimum 6 characters"),
  profileIds: z.array(z.string()).min(1, "Profile is required"),
  yearOfExperience: z
    .number({
      error: "Year of Experience is required",
    })
    .min(1, "Minimum 1 year required"),
  modes: z
    .array(z.enum([SYSTEM_MODE.AI_TRAINING, SYSTEM_MODE.BOOTCAMP]))
    .min(1, "At least one mode is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
