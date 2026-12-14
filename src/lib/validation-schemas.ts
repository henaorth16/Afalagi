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
export const FAMILY_RELATIONSHIP_VALUES = [
  "PARENT",
  "SPOUSE",
  "SIBLING",
  "CHILD",
  "GUARDIAN",
  "RELATIVE",
  "FRIEND",
  "OTHER",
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

const photoUrlValidator = (val: string | undefined | null) =>
  !val || val.startsWith("/") || /^https?:\/\//i.test(val);

export const personPhotoInputSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Photo URL is required")
    .refine(
      photoUrlValidator,
      "Photo URL must be an http(s) URL or relative path"
    ),
  caption: z.string().trim().max(200).optional(),
  isPrimary: z.boolean(),
});

export const familyContactInputSchema = z
  .object({
    id: z.string().optional(),
    fullName: z.string().trim().max(120),
    relationship: z.enum(FAMILY_RELATIONSHIP_VALUES),
    phone: z.string().trim().max(40),
    altPhone: z.string().trim().max(40).optional(),
    consentToPublish: z.boolean(),
  })
  .superRefine((val, ctx) => {
    const hasAnyInput = Boolean(val.fullName || val.phone || val.altPhone);
    if (!hasAnyInput) return;

    if (val.fullName.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["fullName"],
        message: "Contact name must be at least 2 characters",
      });
    }
    if (val.phone.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Valid phone number is required",
      });
    }
  });

export const missingPersonSchema = z.object({
  id: z.string().optional(),
  caseType: z.enum(CASE_TYPE_VALUES),
  fullName: z.string().trim().min(3, "Full name is required"),
  aliases: z.string().optional(),
  gender: z.enum(GENDER_VALUES, "Gender is required"),
  dob: z
    .string()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      "Invalid date of birth"
    ),
  estimatedAge: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        (!isNaN(Number(val)) &&
          Number.isInteger(Number(val)) &&
          Number(val) >= 0 &&
          Number(val) <= 130),
      "Estimated age must be a whole number between 0 and 130"
    ),
  lastSeenDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), "Invalid last seen date"),
  lastSeenPlace: z.string().trim().min(2, "Last seen place is required"),
  lastSeenCity: z.string().trim().max(120).optional(),
  lastSeenRegion: z.string().trim().max(120).optional(),
  lastSeenCountry: z.string().trim().max(120).optional(),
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
  photoUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      photoUrlValidator,
      "Photo URL must be an http(s) URL or relative path"
    ),
  isVulnerable: z.boolean(),
  photos: z.array(personPhotoInputSchema),
  familyContact: familyContactInputSchema.optional(),
});

export type MissingPersonFormValues = z.infer<typeof missingPersonSchema>;

export const missingPersonApiSchema = missingPersonSchema.extend({
  caseType: z.enum(CASE_TYPE_VALUES).optional().default("MISSING"),
  status: z.enum(MISSING_STATUS_VALUES).optional().default("ACTIVE"),
  aliases: z.union([z.string(), z.array(z.string())]).optional(),
  estimatedAge: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .refine(
      (val) =>
        val === undefined ||
        val === null ||
        val === "" ||
        (!isNaN(Number(val)) &&
          Number.isInteger(Number(val)) &&
          Number(val) >= 0 &&
          Number(val) <= 130),
      "Estimated age must be a whole number between 0 and 130"
    ),
  isVulnerable: z.boolean().optional().default(false),
  photos: z.array(personPhotoInputSchema).optional().default([]),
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
      photoUrlValidator,
      "Photo URL must be an http(s) URL or relative path"
    ),
});

export type MissingPersonApiInput = z.infer<typeof missingPersonApiSchema>;

export const missingPersonStatusPatchSchema = z.object({
  status: z.enum(["ACTIVE", "FOUND", "REUNITED", "CLOSED"]),
  note: z.string().trim().max(500).optional(),
});

export const missingPersonQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(MISSING_STATUS_VALUES).optional(),
  caseType: z.enum(CASE_TYPE_VALUES).optional(),
  gender: z.enum(GENDER_VALUES).optional(),
  region: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).optional(),
  mine: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

function parseAliases(input: string | string[] | undefined): string[] {
  if (!input) return [];
  const raw = Array.isArray(input) ? input : input.split(",");
  return Array.from(
    new Set(raw.map((item) => item.trim()).filter(Boolean))
  );
}

/**
 * Normalizes validated missing-person API input into Prisma write data.
 */
export function mapMissingPersonWriteData(data: MissingPersonApiInput) {
  const parsedReward =
    data.reward === undefined || data.reward === null || data.reward === ""
      ? null
      : Number(data.reward);

  const parsedEstimatedAge =
    data.estimatedAge === undefined ||
    data.estimatedAge === null ||
    data.estimatedAge === ""
      ? null
      : Number(data.estimatedAge);

  const normalizedPhotos = (data.photos ?? []).map((photo, index, arr) => {
    const hasExplicitPrimary = arr.some((p) => p.isPrimary);
    return {
      url: photo.url.trim(),
      caption: photo.caption?.trim() || null,
      isPrimary: hasExplicitPrimary ? photo.isPrimary : index === 0,
    };
  });

  const primaryPhoto =
    normalizedPhotos.find((p) => p.isPrimary)?.url ??
    normalizedPhotos[0]?.url ??
    data.photoUrl?.trim() ??
    null;

  const contact =
    data.familyContact &&
    data.familyContact.fullName.trim().length >= 2 &&
    data.familyContact.phone.trim().length >= 5
      ? {
          id: data.familyContact.id,
          fullName: data.familyContact.fullName.trim(),
          relationship: data.familyContact.relationship,
          phone: data.familyContact.phone.trim(),
          altPhone: data.familyContact.altPhone?.trim() || null,
          consentToPublish: data.familyContact.consentToPublish,
        }
      : null;

  return {
    personData: {
      fullName: data.fullName,
      aliases: parseAliases(data.aliases),
      gender: data.gender,
      dob: data.dob ? new Date(data.dob) : null,
      estimatedAge: parsedEstimatedAge,
      lastSeenDate: new Date(data.lastSeenDate),
      lastSeenPlace: data.lastSeenPlace,
      lastSeenCity: data.lastSeenCity?.trim() || null,
      lastSeenRegion: data.lastSeenRegion?.trim() || null,
      lastSeenCountry: data.lastSeenCountry?.trim() || null,
      clothing: data.clothing?.trim() || null,
      physicalMarks: data.physicalMarks?.trim() || null,
      description: data.description?.trim() || null,
      reward: parsedReward,
      caseType: data.caseType,
      status: data.status,
      isVulnerable: data.isVulnerable,
      photoUrl: primaryPhoto,
    },
    photos: normalizedPhotos,
    familyContact: contact,
  };
}

export const SIGHTING_STATUS_VALUES = [
  "PENDING",
  "VERIFIED",
  "FALSE_LEAD",
  "RESOLVED",
] as const;

export const sightingCreateSchema = z.object({
  location: z.string().trim().min(2, "Sighting location is required").max(200),
  city: z.string().trim().max(120).optional(),
  region: z.string().trim().max(120).optional(),
  seenAt: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), "Valid sighting date is required"),
  description: z
    .string()
    .trim()
    .min(5, "Please describe what you saw")
    .max(2000),
  photoUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      photoUrlValidator,
      "Photo URL must be an http(s) URL or relative path"
    ),
  reporterName: z.string().trim().max(120).optional(),
  reporterPhone: z.string().trim().max(40).optional(),
});

export type SightingCreateInput = z.infer<typeof sightingCreateSchema>;

export const sightingModerationSchema = z.object({
  status: z.enum(SIGHTING_STATUS_VALUES),
});

export const familyCreateSchema = z.object({
  familyName: z.string().trim().min(2, "Family name is required").max(120),
  originRegion: z.string().trim().max(120).optional(),
  originCity: z.string().trim().max(120).optional(),
  currentLocation: z.string().trim().max(200).optional(),
  primaryPhone: z.string().trim().max(40).optional(),
  secondaryPhone: z.string().trim().max(40).optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || z.string().email().safeParse(val).success, "Invalid email"),
  preferredLanguage: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
  memberIds: z.array(z.string()).optional().default([]),
});

export type FamilyCreateInput = z.infer<typeof familyCreateSchema>;

export const familyPatchSchema = z.object({
  familyName: z.string().trim().min(2).max(120).optional(),
  originRegion: z.string().trim().max(120).optional().nullable(),
  originCity: z.string().trim().max(120).optional().nullable(),
  currentLocation: z.string().trim().max(200).optional().nullable(),
  primaryPhone: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  linkMemberId: z.string().optional(),
  unlinkMemberId: z.string().optional(),
});

export const caseStatusTransitionSchema = z.object({
  status: z.enum(MISSING_STATUS_VALUES),
  note: z.string().trim().max(500).optional(),
});

export const adminCaseModerationSchema = z.object({
  isVerified: z.boolean().optional(),
  status: z.enum(MISSING_STATUS_VALUES).optional(),
  note: z.string().trim().max(500).optional(),
});

