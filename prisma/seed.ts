import "dotenv/config";
import {
  CaseType,
  FamilyRelationship,
  Gender,
  MissingStatus,
  PrismaClient,
  SightingStatus,
  UserRole,
} from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required to seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "Afalagi@2026";

type SeedUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
};

type SeedFamily = {
  id: string;
  familyName: string;
  originRegion: string;
  originCity: string;
  currentLocation: string;
  primaryPhone: string;
  secondaryPhone?: string;
  email?: string;
  preferredLanguage: string;
  notes: string;
  createdById: string;
};

type SeedCase = {
  id: string;
  caseNumber: string;
  caseType: CaseType;
  status: MissingStatus;
  isVerified: boolean;
  isVulnerable: boolean;
  fullName: string;
  aliases: string[];
  gender: Gender;
  dob?: Date;
  estimatedAge: number;
  nationality: string;
  languages: string[];
  heightCm?: number;
  weightKg?: number;
  eyeColor?: string;
  hairColor?: string;
  skinTone?: string;
  clothing: string;
  physicalMarks?: string;
  medicalConditions?: string;
  description: string;
  lastSeenDate: Date;
  lastSeenPlace: string;
  lastSeenCity: string;
  lastSeenRegion: string;
  lastSeenCountry: string;
  reward?: number;
  foundAt?: Date;
  closedAt?: Date;
  resolutionNotes?: string;
  reporterId: string;
  verifiedById?: string;
  familyId?: string;
  contact: {
    id: string;
    fullName: string;
    relationship: FamilyRelationship;
    phone: string;
    altPhone?: string;
    email?: string;
    isPrimary: boolean;
    consentToPublish: boolean;
    notes?: string;
  };
};

type SeedSighting = {
  id: string;
  missingPersonId: string;
  location: string;
  city: string;
  region: string;
  seenAt: Date;
  description: string;
  reporterName: string;
  reporterPhone: string;
  status: SightingStatus;
  reporterId?: string;
};

type SeedCaseUpdate = {
  id: string;
  missingPersonId: string;
  actorId: string;
  previousStatus: MissingStatus | null;
  newStatus: MissingStatus;
  note: string;
  createdAt: Date;
};

const SEED_USERS: SeedUser[] = [
  {
    id: "seed-user-admin",
    email: "admin@afalagi.org",
    name: "Dawit Mekonnen",
    phone: "+251911200100",
    role: "ADMIN",
  },
  {
    id: "seed-user-moderator",
    email: "moderator@afalagi.org",
    name: "Selamawit Tesfaye",
    phone: "+251911200101",
    role: "MODERATOR",
  },
  {
    id: "seed-user-reporter-1",
    email: "abebe@afalagi.org",
    name: "Abebe Bikila",
    phone: "+251911200102",
    role: "VERIFIED_REPORTER",
  },
  {
    id: "seed-user-reporter-2",
    email: "tigist@afalagi.org",
    name: "Tigist Haile",
    phone: "+251911200103",
    role: "USER",
  },
];

const SEED_FAMILIES: SeedFamily[] = [
  {
    id: "seed-family-bekele",
    familyName: "Bekele Household",
    originRegion: "Addis Ababa",
    originCity: "Addis Ababa",
    currentLocation: "Bole Sub-City, Woreda 03, Addis Ababa",
    primaryPhone: "+251911340011",
    secondaryPhone: "+251911340012",
    email: "bekele.family@example.org",
    preferredLanguage: "Amharic",
    notes: "Seeking nephew and elderly uncle separated near Bole Medhanialem.",
    createdById: "seed-user-reporter-1",
  },
  {
    id: "seed-family-tadesse",
    familyName: "Tadesse Family",
    originRegion: "Oromia",
    originCity: "Adama",
    currentLocation: "Kebele 09, Adama",
    primaryPhone: "+251922450021",
    preferredLanguage: "Afaan Oromo",
    notes: "Coordinating with local community leaders in East Shewa.",
    createdById: "seed-user-reporter-1",
  },
  {
    id: "seed-family-gebremedhin",
    familyName: "Gebremedhin Family",
    originRegion: "Tigray",
    originCity: "Mekelle",
    currentLocation: "Hawelti Sub-City, Mekelle",
    primaryPhone: "+251914780031",
    preferredLanguage: "Tigrigna",
    notes: "Searching for relatives displaced during transit via Kombolcha.",
    createdById: "seed-user-reporter-2",
  },
];

const SEED_CASES: SeedCase[] = [
  {
    id: "seed-case-01",
    caseNumber: "AFG-2026-0001",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: true,
    fullName: "Yohannes Bekele Girma",
    aliases: ["Yohani"],
    gender: "MALE",
    dob: new Date("2017-04-12T00:00:00.000Z"),
    estimatedAge: 9,
    nationality: "Ethiopian",
    languages: ["Amharic"],
    heightCm: 132,
    weightKg: 29,
    eyeColor: "Dark Brown",
    hairColor: "Black",
    skinTone: "Medium Brown",
    clothing: "Blue school sweater, khaki trousers, and white sneakers",
    physicalMarks: "Small round scar above left eyebrow",
    description:
      "Last seen walking home from Bole primary school area around 3:45 PM after afternoon dismissal.",
    lastSeenDate: new Date("2026-12-08T12:45:00.000Z"),
    lastSeenPlace: "Bole Medhanialem Taxi Stand",
    lastSeenCity: "Addis Ababa",
    lastSeenRegion: "Addis Ababa",
    lastSeenCountry: "Ethiopia",
    reward: 15000,
    reporterId: "seed-user-reporter-1",
    verifiedById: "seed-user-moderator",
    familyId: "seed-family-bekele",
    contact: {
      id: "seed-contact-01",
      fullName: "Hanna Bekele",
      relationship: "PARENT",
      phone: "+251911340011",
      altPhone: "+251911340012",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-02",
    caseNumber: "AFG-2026-0002",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: true,
    fullName: "Alemayehu Tadesse Wolde",
    aliases: ["Gash Alemu"],
    gender: "MALE",
    dob: new Date("1952-09-03T00:00:00.000Z"),
    estimatedAge: 74,
    nationality: "Ethiopian",
    languages: ["Amharic", "Afaan Oromo"],
    heightCm: 168,
    weightKg: 64,
    eyeColor: "Brown",
    hairColor: "Gray",
    clothing: "Traditional white gabi over a gray jacket and brown leather shoes",
    physicalMarks: "Walks with a wooden cane; slight limp on right leg",
    medicalConditions: "Memory impairment / early dementia; takes blood pressure medication",
    description:
      "Stepped out for a morning walk near St. George Church in Piassa and did not return home.",
    lastSeenDate: new Date("2026-12-06T06:30:00.000Z"),
    lastSeenPlace: "Piassa St. George Square",
    lastSeenCity: "Addis Ababa",
    lastSeenRegion: "Addis Ababa",
    lastSeenCountry: "Ethiopia",
    reporterId: "seed-user-reporter-1",
    verifiedById: "seed-user-admin",
    familyId: "seed-family-bekele",
    contact: {
      id: "seed-contact-02",
      fullName: "Bereket Alemayehu",
      relationship: "CHILD",
      phone: "+251911340099",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-03",
    caseNumber: "AFG-2026-0003",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: false,
    fullName: "Chaltu Gemechu Dibaba",
    aliases: ["Chaltu"],
    gender: "FEMALE",
    dob: new Date("2001-11-20T00:00:00.000Z"),
    estimatedAge: 25,
    nationality: "Ethiopian",
    languages: ["Afaan Oromo", "Amharic"],
    heightCm: 163,
    weightKg: 57,
    eyeColor: "Dark Brown",
    hairColor: "Black (braided)",
    clothing: "Olive green coat, black jeans, carrying a brown tote bag",
    description:
      "Was traveling from Adama bus station toward Addis Ababa for a university document pickup.",
    lastSeenDate: new Date("2026-12-04T09:15:00.000Z"),
    lastSeenPlace: "Adama Main Bus Terminal",
    lastSeenCity: "Adama",
    lastSeenRegion: "Oromia",
    lastSeenCountry: "Ethiopia",
    reward: 10000,
    reporterId: "seed-user-reporter-1",
    verifiedById: "seed-user-moderator",
    familyId: "seed-family-tadesse",
    contact: {
      id: "seed-contact-03",
      fullName: "Tolossa Gemechu",
      relationship: "SIBLING",
      phone: "+251922450021",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-04",
    caseNumber: "AFG-2026-0004",
    caseType: "FOUND_PERSON",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: true,
    fullName: "Unknown Boy (Calls himself Sami)",
    aliases: ["Sami"],
    gender: "MALE",
    estimatedAge: 6,
    nationality: "Ethiopian",
    languages: ["Amharic", "Sidama"],
    heightCm: 115,
    clothing: "Red hoodie with cartoon print and navy shorts",
    physicalMarks: "Birthmark on right forearm",
    description:
      "Found safely by neighborhood elders near Hawassa Lake promenade. Currently cared for at Hawassa Community Center.",
    lastSeenDate: new Date("2026-12-10T14:00:00.000Z"),
    lastSeenPlace: "Lake Hawassa Amora Gedel Park",
    lastSeenCity: "Hawassa",
    lastSeenRegion: "Sidama",
    lastSeenCountry: "Ethiopia",
    reporterId: "seed-user-moderator",
    verifiedById: "seed-user-admin",
    contact: {
      id: "seed-contact-04",
      fullName: "Hawassa Child Welfare Desk",
      relationship: "GUARDIAN",
      phone: "+251462205511",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-05",
    caseNumber: "AFG-2026-0005",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: false,
    isVulnerable: false,
    fullName: "Mekdes Alemu Kassahun",
    aliases: ["Meki"],
    gender: "FEMALE",
    dob: new Date("1996-02-14T00:00:00.000Z"),
    estimatedAge: 30,
    nationality: "Ethiopian",
    languages: ["Amharic", "English"],
    heightCm: 166,
    clothing: "Black blazer, cream blouse, carrying a black laptop backpack",
    description:
      "Last contacted colleagues around noon near Bahir Dar Tana Market; phone has been unreachable since.",
    lastSeenDate: new Date("2026-12-09T11:30:00.000Z"),
    lastSeenPlace: "Tana Market Junction",
    lastSeenCity: "Bahir Dar",
    lastSeenRegion: "Amhara",
    lastSeenCountry: "Ethiopia",
    reporterId: "seed-user-reporter-2",
    contact: {
      id: "seed-contact-05",
      fullName: "Fikadu Kassahun",
      relationship: "PARENT",
      phone: "+251918440077",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-06",
    caseNumber: "AFG-2026-0006",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: true,
    fullName: "Hagos Gebremedhin Berhe",
    aliases: ["Hagos"],
    gender: "MALE",
    dob: new Date("1960-06-18T00:00:00.000Z"),
    estimatedAge: 66,
    nationality: "Ethiopian",
    languages: ["Tigrigna", "Amharic"],
    heightCm: 171,
    clothing: "Beige windbreaker jacket, dark trousers, gray cap",
    medicalConditions: "Diabetic; carries insulin pen",
    description:
      "Separated from traveling companions at a highway rest stop while heading north.",
    lastSeenDate: new Date("2026-12-02T15:00:00.000Z"),
    lastSeenPlace: "Kombolcha Bus Station",
    lastSeenCity: "Kombolcha",
    lastSeenRegion: "Amhara",
    lastSeenCountry: "Ethiopia",
    reward: 20000,
    reporterId: "seed-user-reporter-2",
    verifiedById: "seed-user-moderator",
    familyId: "seed-family-gebremedhin",
    contact: {
      id: "seed-contact-06",
      fullName: "Mebrahtu Gebremedhin",
      relationship: "SIBLING",
      phone: "+251914780031",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-07",
    caseNumber: "AFG-2026-0007",
    caseType: "FOUND_PERSON",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: true,
    fullName: "Elderly Woman (Says name is Zenebech)",
    aliases: ["Mama Zenebech"],
    gender: "FEMALE",
    estimatedAge: 70,
    nationality: "Ethiopian",
    languages: ["Amharic"],
    heightCm: 155,
    clothing: "Burgundy shawl (netela) and black patterned dress",
    physicalMarks: "Traditional cross tattoo on forehead",
    description:
      "Found disoriented near Merkato Anwar Mosque. Volunteers at local Red Cross post are hosting her safely.",
    lastSeenDate: new Date("2026-12-11T10:20:00.000Z"),
    lastSeenPlace: "Anwar Mosque Square, Merkato",
    lastSeenCity: "Addis Ababa",
    lastSeenRegion: "Addis Ababa",
    lastSeenCountry: "Ethiopia",
    reporterId: "seed-user-moderator",
    verifiedById: "seed-user-admin",
    contact: {
      id: "seed-contact-07",
      fullName: "Merkato Community Liaison",
      relationship: "OTHER",
      phone: "+251911550202",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-08",
    caseNumber: "AFG-2026-0008",
    caseType: "MISSING",
    status: "FOUND",
    isVerified: true,
    isVulnerable: false,
    fullName: "Robel Girma Negash",
    aliases: ["Robi"],
    gender: "MALE",
    dob: new Date("2008-08-25T00:00:00.000Z"),
    estimatedAge: 18,
    nationality: "Ethiopian",
    languages: ["Amharic", "English"],
    heightCm: 175,
    clothing: "Black hoodie, gray sweatpants, blue backpack",
    description:
      "Went missing after football practice in Kazanchis; located safely in Bishoftu and awaiting family pickup.",
    lastSeenDate: new Date("2026-11-28T17:10:00.000Z"),
    lastSeenPlace: "Kazanchis Youth Field",
    lastSeenCity: "Addis Ababa",
    lastSeenRegion: "Addis Ababa",
    lastSeenCountry: "Ethiopia",
    foundAt: new Date("2026-12-03T11:00:00.000Z"),
    resolutionNotes: "Confirmed safe at Bishoftu police station.",
    reporterId: "seed-user-reporter-1",
    verifiedById: "seed-user-moderator",
    contact: {
      id: "seed-contact-08",
      fullName: "Girma Negash",
      relationship: "PARENT",
      phone: "+251911770808",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-09",
    caseNumber: "AFG-2026-0009",
    caseType: "MISSING",
    status: "REUNITED",
    isVerified: true,
    isVulnerable: true,
    fullName: "Rahel Dawit Assefa",
    aliases: ["Rahi"],
    gender: "FEMALE",
    dob: new Date("2019-01-10T00:00:00.000Z"),
    estimatedAge: 7,
    nationality: "Ethiopian",
    languages: ["Amharic"],
    heightCm: 120,
    clothing: "Yellow cardigan and pleated navy skirt",
    description:
      "Separated from mother during weekend market shopping in Dire Dawa; safely reunited within 24 hours via community sighting.",
    lastSeenDate: new Date("2026-11-20T09:00:00.000Z"),
    lastSeenPlace: "Kefira Market",
    lastSeenCity: "Dire Dawa",
    lastSeenRegion: "Dire Dawa",
    lastSeenCountry: "Ethiopia",
    foundAt: new Date("2026-11-21T08:00:00.000Z"),
    closedAt: new Date("2026-11-21T12:00:00.000Z"),
    resolutionNotes: "Reunited with mother after a verified merchant sighting.",
    reporterId: "seed-user-reporter-2",
    verifiedById: "seed-user-admin",
    contact: {
      id: "seed-contact-09",
      fullName: "Saba Assefa",
      relationship: "PARENT",
      phone: "+251915220909",
      isPrimary: true,
      consentToPublish: false,
    },
  },
  {
    id: "seed-case-10",
    caseNumber: "AFG-2026-0010",
    caseType: "MISSING",
    status: "ACTIVE",
    isVerified: true,
    isVulnerable: false,
    fullName: "Biniyam Tesfaye Desta",
    aliases: ["Bini"],
    gender: "MALE",
    dob: new Date("1993-05-19T00:00:00.000Z"),
    estimatedAge: 33,
    nationality: "Ethiopian",
    languages: ["Afaan Oromo", "Amharic"],
    heightCm: 178,
    clothing: "Denim jacket, white t-shirt, brown boots",
    physicalMarks: "Small vertical scar on left cheek",
    description:
      "Driver who last called family while passing Jimma checkpoint en route to Gambella.",
    lastSeenDate: new Date("2026-12-01T16:40:00.000Z"),
    lastSeenPlace: "Jimma Western Exit Checkpoint",
    lastSeenCity: "Jimma",
    lastSeenRegion: "Oromia",
    lastSeenCountry: "Ethiopia",
    reward: 25000,
    reporterId: "seed-user-reporter-1",
    verifiedById: "seed-user-moderator",
    contact: {
      id: "seed-contact-10",
      fullName: "Meron Tesfaye",
      relationship: "SPOUSE",
      phone: "+251917330101",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-11",
    caseNumber: "AFG-2026-0011",
    caseType: "FOUND_PERSON",
    status: "CLOSED",
    isVerified: true,
    isVulnerable: false,
    fullName: "Abdu Mohammed Ali",
    aliases: [],
    gender: "MALE",
    estimatedAge: 42,
    nationality: "Ethiopian",
    languages: ["Amharic", "Somali"],
    heightCm: 170,
    clothing: "Light blue collared shirt and gray slacks",
    description:
      "Found injured after minor road incident near Gondar; treated and family reached.",
    lastSeenDate: new Date("2026-11-12T13:00:00.000Z"),
    lastSeenPlace: "Gondar Piazza Bus Stop",
    lastSeenCity: "Gondar",
    lastSeenRegion: "Amhara",
    lastSeenCountry: "Ethiopia",
    foundAt: new Date("2026-11-12T13:00:00.000Z"),
    closedAt: new Date("2026-11-15T10:00:00.000Z"),
    resolutionNotes: "Family contacted and case closed.",
    reporterId: "seed-user-moderator",
    verifiedById: "seed-user-admin",
    contact: {
      id: "seed-contact-11",
      fullName: "Gondar Hospital Social Desk",
      relationship: "OTHER",
      phone: "+251581140022",
      isPrimary: true,
      consentToPublish: true,
    },
  },
  {
    id: "seed-case-12",
    caseNumber: "AFG-2026-0012",
    caseType: "MISSING",
    status: "PENDING_REVIEW",
    isVerified: false,
    isVulnerable: true,
    fullName: "Liya Solomon Kebede",
    aliases: ["Liyu"],
    gender: "FEMALE",
    dob: new Date("2011-07-30T00:00:00.000Z"),
    estimatedAge: 15,
    nationality: "Ethiopian",
    languages: ["Amharic"],
    heightCm: 158,
    clothing: "Purple zip-up hoodie and black canvas shoes",
    description:
      "Did not return after evening tutoring session near Megenagna; report awaiting moderator verification.",
    lastSeenDate: new Date("2026-12-13T15:30:00.000Z"),
    lastSeenPlace: "Megenagna Light Rail Station",
    lastSeenCity: "Addis Ababa",
    lastSeenRegion: "Addis Ababa",
    lastSeenCountry: "Ethiopia",
    reporterId: "seed-user-reporter-2",
    contact: {
      id: "seed-contact-12",
      fullName: "Solomon Kebede",
      relationship: "PARENT",
      phone: "+251911880412",
      isPrimary: true,
      consentToPublish: true,
    },
  },
];

const SEED_SIGHTINGS: SeedSighting[] = [
  {
    id: "seed-sighting-01",
    missingPersonId: "seed-case-01",
    location: "Atlas Traffic Light, near bakery",
    city: "Addis Ababa",
    region: "Addis Ababa",
    seenAt: new Date("2026-12-09T07:30:00.000Z"),
    description:
      "Saw a boy matching the description in a blue sweater asking shopkeepers for directions toward Bole.",
    reporterName: "Kebede T.",
    reporterPhone: "+251911009911",
    status: "VERIFIED",
    reporterId: "seed-user-reporter-2",
  },
  {
    id: "seed-sighting-02",
    missingPersonId: "seed-case-01",
    location: "Bole Bulbula Main Road",
    city: "Addis Ababa",
    region: "Addis Ababa",
    seenAt: new Date("2026-12-11T14:15:00.000Z"),
    description:
      "Possible sighting near mini-bus stop; child was wearing a dark jacket over a blue top.",
    reporterName: "Sara M.",
    reporterPhone: "+251912008822",
    status: "PENDING",
  },
  {
    id: "seed-sighting-03",
    missingPersonId: "seed-case-02",
    location: "Arada Post Office Bench",
    city: "Addis Ababa",
    region: "Addis Ababa",
    seenAt: new Date("2026-12-07T10:00:00.000Z"),
    description:
      "Elderly gentleman in white gabi with a wooden cane resting outside the post office.",
    reporterName: "Eyob G.",
    reporterPhone: "+251913007733",
    status: "VERIFIED",
  },
  {
    id: "seed-sighting-04",
    missingPersonId: "seed-case-03",
    location: "Mojo Toll Plaza Café",
    city: "Mojo",
    region: "Oromia",
    seenAt: new Date("2026-12-05T11:20:00.000Z"),
    description:
      "Woman in olive coat carrying a brown tote bag stopped briefly to charge her phone.",
    reporterName: "Bona K.",
    reporterPhone: "+251922006644",
    status: "PENDING",
  },
  {
    id: "seed-sighting-05",
    missingPersonId: "seed-case-05",
    location: "Piazza Supermarket, Bahir Dar",
    city: "Bahir Dar",
    region: "Amhara",
    seenAt: new Date("2026-12-10T09:45:00.000Z"),
    description: "Looked similar from a distance, but was traveling with a large tour group.",
    reporterName: "Almaz D.",
    reporterPhone: "+251918005555",
    status: "FALSE_LEAD",
  },
  {
    id: "seed-sighting-06",
    missingPersonId: "seed-case-06",
    location: "Dessie Bus Terminal Entrance",
    city: "Dessie",
    region: "Amhara",
    seenAt: new Date("2026-12-04T08:10:00.000Z"),
    description:
      "Spoke Tigrigna to ticket attendant asking for buses heading toward Woldia.",
    reporterName: "Yonas A.",
    reporterPhone: "+251914004466",
    status: "VERIFIED",
  },
  {
    id: "seed-sighting-07",
    missingPersonId: "seed-case-09",
    location: "Kefira Spice Stalls",
    city: "Dire Dawa",
    region: "Dire Dawa",
    seenAt: new Date("2026-11-20T15:30:00.000Z"),
    description:
      "Merchant kept the child safe at stall #14 until police and mother arrived.",
    reporterName: "Fatuma H.",
    reporterPhone: "+251915003377",
    status: "RESOLVED",
  },
  {
    id: "seed-sighting-08",
    missingPersonId: "seed-case-10",
    location: "Bedele Roadside Diner",
    city: "Bedele",
    region: "Oromia",
    seenAt: new Date("2026-12-03T13:05:00.000Z"),
    description:
      "Someone matching Biniyam's height and denim jacket stopped for lunch around 4 PM.",
    reporterName: "Tarekegn W.",
    reporterPhone: "+251917002288",
    status: "PENDING",
  },
];

const SEED_UPDATES: SeedCaseUpdate[] = [
  {
    id: "seed-update-01",
    missingPersonId: "seed-case-01",
    actorId: "seed-user-reporter-1",
    previousStatus: null,
    newStatus: "ACTIVE",
    note: "Initial missing child report filed with school photo details.",
    createdAt: new Date("2026-12-08T14:00:00.000Z"),
  },
  {
    id: "seed-update-02",
    missingPersonId: "seed-case-01",
    actorId: "seed-user-moderator",
    previousStatus: "ACTIVE",
    newStatus: "ACTIVE",
    note: "Case verified with family and local sub-city police reference.",
    createdAt: new Date("2026-12-08T16:30:00.000Z"),
  },
  {
    id: "seed-update-03",
    missingPersonId: "seed-case-08",
    actorId: "seed-user-reporter-1",
    previousStatus: null,
    newStatus: "ACTIVE",
    note: "Case created.",
    createdAt: new Date("2026-11-28T19:00:00.000Z"),
  },
  {
    id: "seed-update-04",
    missingPersonId: "seed-case-08",
    actorId: "seed-user-moderator",
    previousStatus: "ACTIVE",
    newStatus: "FOUND",
    note: "Located safely in Bishoftu; family notified.",
    createdAt: new Date("2026-12-03T11:00:00.000Z"),
  },
  {
    id: "seed-update-05",
    missingPersonId: "seed-case-09",
    actorId: "seed-user-reporter-2",
    previousStatus: null,
    newStatus: "ACTIVE",
    note: "Urgent missing child alert published.",
    createdAt: new Date("2026-11-20T10:00:00.000Z"),
  },
  {
    id: "seed-update-06",
    missingPersonId: "seed-case-09",
    actorId: "seed-user-admin",
    previousStatus: "ACTIVE",
    newStatus: "REUNITED",
    note: "Safely reunited with mother in Dire Dawa.",
    createdAt: new Date("2026-11-21T12:00:00.000Z"),
  },
];

async function main() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  for (const u of SEED_USERS) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        phone: u.phone,
        role: u.role,
        emailVerified: true,
      },
      create: {
        id: u.id,
        email: u.email,
        name: u.name,
        phone: u.phone,
        role: u.role,
        emailVerified: true,
      },
    });

    const userRecord = await prisma.user.findUniqueOrThrow({
      where: { email: u.email },
      select: { id: true },
    });

    await prisma.account.upsert({
      where: {
        providerId_accountId: {
          providerId: "credential",
          accountId: userRecord.id,
        },
      },
      update: {
        password: passwordHash,
      },
      create: {
        id: `seed-account-${u.id}`,
        accountId: userRecord.id,
        providerId: "credential",
        userId: userRecord.id,
        password: passwordHash,
      },
    });
  }

  // Resolve actual user IDs by email in case a user already existed before seeding
  const userBySeedId = new Map<string, string>();
  for (const u of SEED_USERS) {
    const dbUser = await prisma.user.findUniqueOrThrow({
      where: { email: u.email },
      select: { id: true },
    });
    userBySeedId.set(u.id, dbUser.id);
  }
  const resolveUserId = (seedId?: string) =>
    seedId ? (userBySeedId.get(seedId) ?? seedId) : undefined;

  for (const f of SEED_FAMILIES) {
    await prisma.family.upsert({
      where: { id: f.id },
      update: {
        familyName: f.familyName,
        originRegion: f.originRegion,
        originCity: f.originCity,
        currentLocation: f.currentLocation,
        primaryPhone: f.primaryPhone,
        secondaryPhone: f.secondaryPhone ?? null,
        email: f.email ?? null,
        preferredLanguage: f.preferredLanguage,
        notes: f.notes,
      },
      create: {
        id: f.id,
        familyName: f.familyName,
        originRegion: f.originRegion,
        originCity: f.originCity,
        currentLocation: f.currentLocation,
        primaryPhone: f.primaryPhone,
        secondaryPhone: f.secondaryPhone ?? null,
        email: f.email ?? null,
        preferredLanguage: f.preferredLanguage,
        notes: f.notes,
        createdById: resolveUserId(f.createdById)!,
      },
    });
  }

  for (const c of SEED_CASES) {
    const personData = {
      caseType: c.caseType,
      status: c.status,
      isVerified: c.isVerified,
      isVulnerable: c.isVulnerable,
      fullName: c.fullName,
      aliases: c.aliases,
      gender: c.gender,
      dob: c.dob ?? null,
      estimatedAge: c.estimatedAge,
      nationality: c.nationality,
      languages: c.languages,
      heightCm: c.heightCm ?? null,
      weightKg: c.weightKg ?? null,
      eyeColor: c.eyeColor ?? null,
      hairColor: c.hairColor ?? null,
      skinTone: c.skinTone ?? null,
      clothing: c.clothing,
      physicalMarks: c.physicalMarks ?? null,
      medicalConditions: c.medicalConditions ?? null,
      description: c.description,
      lastSeenDate: c.lastSeenDate,
      lastSeenPlace: c.lastSeenPlace,
      lastSeenCity: c.lastSeenCity,
      lastSeenRegion: c.lastSeenRegion,
      lastSeenCountry: c.lastSeenCountry,
      reward: c.reward ?? null,
      rewardCurrency: "ETB",
      foundAt: c.foundAt ?? null,
      closedAt: c.closedAt ?? null,
      resolutionNotes: c.resolutionNotes ?? null,
      deletedAt: null,
      reporterId: resolveUserId(c.reporterId)!,
      verifiedById: resolveUserId(c.verifiedById) ?? null,
      familyId: c.familyId ?? null,
    };

    const upsertedCase = await prisma.missingPerson.upsert({
      where: { caseNumber: c.caseNumber },
      update: personData,
      create: {
        id: c.id,
        caseNumber: c.caseNumber,
        ...personData,
      },
    });

    await prisma.familyContact.upsert({
      where: { id: c.contact.id },
      update: {
        fullName: c.contact.fullName,
        relationship: c.contact.relationship,
        phone: c.contact.phone,
        altPhone: c.contact.altPhone ?? null,
        email: c.contact.email ?? null,
        isPrimary: c.contact.isPrimary,
        consentToPublish: c.contact.consentToPublish,
        notes: c.contact.notes ?? null,
        missingPersonId: upsertedCase.id,
        familyId: c.familyId ?? null,
      },
      create: {
        id: c.contact.id,
        fullName: c.contact.fullName,
        relationship: c.contact.relationship,
        phone: c.contact.phone,
        altPhone: c.contact.altPhone ?? null,
        email: c.contact.email ?? null,
        isPrimary: c.contact.isPrimary,
        consentToPublish: c.contact.consentToPublish,
        notes: c.contact.notes ?? null,
        missingPersonId: upsertedCase.id,
        familyId: c.familyId ?? null,
      },
    });
  }

  // Map seed case IDs to actual persisted case IDs
  const caseBySeedId = new Map<string, string>();
  for (const c of SEED_CASES) {
    const dbCase = await prisma.missingPerson.findUniqueOrThrow({
      where: { caseNumber: c.caseNumber },
      select: { id: true },
    });
    caseBySeedId.set(c.id, dbCase.id);
  }

  for (const s of SEED_SIGHTINGS) {
    const missingPersonId = caseBySeedId.get(s.missingPersonId) ?? s.missingPersonId;
    await prisma.sighting.upsert({
      where: { id: s.id },
      update: {
        location: s.location,
        city: s.city,
        region: s.region,
        seenAt: s.seenAt,
        description: s.description,
        reporterName: s.reporterName,
        reporterPhone: s.reporterPhone,
        status: s.status,
        missingPersonId,
        reporterId: resolveUserId(s.reporterId) ?? null,
      },
      create: {
        id: s.id,
        location: s.location,
        city: s.city,
        region: s.region,
        seenAt: s.seenAt,
        description: s.description,
        reporterName: s.reporterName,
        reporterPhone: s.reporterPhone,
        status: s.status,
        missingPersonId,
        reporterId: resolveUserId(s.reporterId) ?? null,
      },
    });
  }

  for (const u of SEED_UPDATES) {
    const missingPersonId = caseBySeedId.get(u.missingPersonId) ?? u.missingPersonId;
    await prisma.caseUpdate.upsert({
      where: { id: u.id },
      update: {
        previousStatus: u.previousStatus,
        newStatus: u.newStatus,
        note: u.note,
        missingPersonId,
        actorId: resolveUserId(u.actorId) ?? null,
      },
      create: {
        id: u.id,
        previousStatus: u.previousStatus,
        newStatus: u.newStatus,
        note: u.note,
        missingPersonId,
        actorId: resolveUserId(u.actorId) ?? null,
        createdAt: u.createdAt,
      },
    });
  }

  const [usersCount, familiesCount, casesCount, contactsCount, sightingsCount, updatesCount] =
    await Promise.all([
      prisma.user.count(),
      prisma.family.count(),
      prisma.missingPerson.count({ where: { deletedAt: null } }),
      prisma.familyContact.count(),
      prisma.sighting.count(),
      prisma.caseUpdate.count(),
    ]);

  console.log("Seed completed successfully:", {
    users: usersCount,
    families: familiesCount,
    missingPersons: casesCount,
    familyContacts: contactsCount,
    sightings: sightingsCount,
    caseUpdates: updatesCount,
  });
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
