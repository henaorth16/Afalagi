import { z } from "zod";

export const GENDER_VALUES = ["MALE", "FEMALE", "OTHER", "UNKNOWN"] as const;
export const CASE_TYPE_VALUES = ["MISSING", "FOUND_PERSON"] as const;
export const MISSING_STATUS_VALUES = [
  "PENDING_REVIEW",
  "ACTIVE",
  "FOUND",
  "REUNITED",
  "CLOSED",
  "ARCHIVED",
] as const;

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: "Name must be at least 2 characters long." })
      .max(50, { message: "Name must be less than 50 characters." }),

    email: z
      .string()
      .min(1, { message: "Email is required." })
      .email({ message: "Please enter a valid email address." }),

    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long." })
      .regex(/[a-z]/, {
        message: "Password must contain at least one lowercase letter.",
      })
      .regex(/[0-9]/, {
        message: "Password must contain at least one number.",
      })
      .regex(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character.",
      }),

    confirmPassword: z
      .string()
      .min(1, { message: "Please confirm your password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginFormSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required." })
    .email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export const missingPersonSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().trim().min(3, "Full name is required"),
  gender: z.enum(GENDER_VALUES, "Gender is required"),
  dob: z
    .string()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      "Invalid date of birth"
    ),
  lastSeenDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), "Invalid last seen date"),
  lastSeenPlace: z.string().trim().min(2, "Last seen place is required"),
  clothing: z.string().optional(),
  physicalMarks: z.string().optional(),
  description: z.string().optional(),
  reward: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) >= 0),
      "Reward must be a non-negative number"
    ),
  photoUrl: z.string().optional(),
});

export type MissingPersonFormValues = z.infer<typeof missingPersonSchema>;

export const missingPersonApiSchema = missingPersonSchema.extend({
  caseType: z.enum(CASE_TYPE_VALUES).optional().default("MISSING"),
  status: z.enum(MISSING_STATUS_VALUES).optional().default("ACTIVE"),
  estimatedAge: z.coerce.number().int().min(0).max(130).optional().nullable(),
  lastSeenCity: z.string().trim().max(120).optional().nullable(),
  lastSeenRegion: z.string().trim().max(120).optional().nullable(),
  lastSeenCountry: z.string().trim().max(120).optional().nullable(),
  isVulnerable: z.boolean().optional().default(false),
  reward: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .refine(
      (val) =>
        val === undefined ||
        val === null ||
        val === "" ||
        (!isNaN(Number(val)) && Number(val) >= 0),
      "Reward must be a non-negative number"
    ),
  photoUrl: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine(
      (val) =>
        !val || val.startsWith("/") || /^https?:\/\//i.test(val),
      "Photo URL must be an http(s) URL or relative path"
    ),
});

export type MissingPersonApiInput = z.infer<typeof missingPersonApiSchema>;

export const missingPersonQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(MISSING_STATUS_VALUES).optional(),
  caseType: z.enum(CASE_TYPE_VALUES).optional(),
  gender: z.enum(GENDER_VALUES).optional(),
  region: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

/**
 * Normalizes validated missing-person API input into Prisma write data.
 */
export function mapMissingPersonWriteData(data: MissingPersonApiInput) {
  const parsedReward =
    data.reward === undefined || data.reward === null || data.reward === ""
      ? null
      : Number(data.reward);

  return {
    fullName: data.fullName,
    gender: data.gender,
    dob: data.dob ? new Date(data.dob) : null,
    estimatedAge: data.estimatedAge ?? null,
    lastSeenDate: new Date(data.lastSeenDate),
    lastSeenPlace: data.lastSeenPlace,
    lastSeenCity: data.lastSeenCity || null,
    lastSeenRegion: data.lastSeenRegion || null,
    lastSeenCountry: data.lastSeenCountry || null,
    clothing: data.clothing?.trim() || null,
    physicalMarks: data.physicalMarks?.trim() || null,
    description: data.description?.trim() || null,
    reward: parsedReward,
    caseType: data.caseType,
    status: data.status,
    isVulnerable: data.isVulnerable,
    photoUrl: data.photoUrl?.trim() || null,
  };
}
