import { describe, expect, it } from "vitest";
import {
  familyCreateSchema,
  mapMissingPersonWriteData,
  missingPersonApiSchema,
  sightingCreateSchema,
} from "@/lib/validation-schemas";

describe("validation-schemas", () => {
  it("validates and normalizes a missing person payload with family contact", () => {
    const parsed = missingPersonApiSchema.safeParse({
      caseType: "MISSING",
      fullName: "Abebe Bikila",
      aliases: "Abi, Abebe B.",
      gender: "MALE",
      dob: "",
      estimatedAge: "28",
      lastSeenDate: "2026-12-01",
      lastSeenPlace: "Bole Medhanialem",
      lastSeenCity: "Addis Ababa",
      lastSeenRegion: "Addis Ababa",
      reward: "5000",
      isVulnerable: true,
      photos: [
        {
          url: "/api/uploads/sample.jpg",
          isPrimary: true,
        },
      ],
      familyContact: {
        fullName: "Almaz Bekele",
        relationship: "SIBLING",
        phone: "+251911223344",
        consentToPublish: true,
      },
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const mapped = mapMissingPersonWriteData(parsed.data);
    expect(mapped.personData.dob).toBeNull();
    expect(mapped.personData.estimatedAge).toBe(28);
    expect(mapped.personData.aliases).toEqual(["Abi", "Abebe B."]);
    expect(mapped.personData.reward).toBe(5000);
    expect(mapped.personData.photoUrl).toBe("/api/uploads/sample.jpg");
    expect(mapped.familyContact?.fullName).toBe("Almaz Bekele");
    expect(mapped.familyContact?.consentToPublish).toBe(true);
  });

  it("rejects negative reward amounts", () => {
    const parsed = missingPersonApiSchema.safeParse({
      fullName: "Sample Person",
      gender: "FEMALE",
      dob: "",
      lastSeenDate: "2026-12-01",
      lastSeenPlace: "Piassa",
      reward: "-100",
    });

    expect(parsed.success).toBe(false);
  });

  it("requires both name and phone when partial family contact is supplied", () => {
    const parsed = missingPersonApiSchema.safeParse({
      fullName: "Sample Person",
      gender: "FEMALE",
      dob: "",
      lastSeenDate: "2026-12-01",
      lastSeenPlace: "Piassa",
      familyContact: {
        fullName: "Only Name",
        relationship: "PARENT",
        phone: "",
        consentToPublish: false,
      },
    });

    expect(parsed.success).toBe(false);
  });

  it("validates sighting submissions", () => {
    const valid = sightingCreateSchema.safeParse({
      location: "Megenagna Square",
      seenAt: "2026-12-10",
      description: "Wearing a blue jacket near the light rail station.",
      reporterPhone: "+251911000000",
    });
    expect(valid.success).toBe(true);

    const invalid = sightingCreateSchema.safeParse({
      location: "A",
      seenAt: "not-a-date",
      description: "hi",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates family creation payloads", () => {
    const valid = familyCreateSchema.safeParse({
      familyName: "Tadesse Family",
      originRegion: "Oromia",
      email: "family@example.com",
    });
    expect(valid.success).toBe(true);

    const badEmail = familyCreateSchema.safeParse({
      familyName: "Tadesse Family",
      email: "invalid-email",
    });
    expect(badEmail.success).toBe(false);
  });
});
