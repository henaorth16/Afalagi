import { apiClient } from "@/lib/axios";
import type { MissingPersonFormValues } from "@/lib/validation-schemas";

export interface MissingPersonListItem {
  id: string;
  caseNumber: string;
  caseType: "MISSING" | "FOUND_PERSON";
  status:
    | "PENDING_REVIEW"
    | "ACTIVE"
    | "FOUND"
    | "REUNITED"
    | "CLOSED"
    | "ARCHIVED";
  isVerified: boolean;
  isVulnerable: boolean;
  fullName: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
  dob: string | null;
  estimatedAge: number | null;
  lastSeenDate: string;
  lastSeenPlace: string;
  lastSeenCity: string | null;
  lastSeenRegion: string | null;
  photoUrl: string | null;
  reward: string | null;
  rewardCurrency: string;
  createdAt: string;
  photos: Array<{
    id: string;
    url: string;
    caption: string | null;
  }>;
  _count: {
    sightings: number;
  };
}

export interface MissingPersonListResponse {
  data: MissingPersonListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MissingPersonQueryParams {
  q?: string;
  status?: string;
  caseType?: string;
  gender?: string;
  region?: string;
  city?: string;
  page?: number;
  limit?: number;
}

export async function getMissingPersons(params?: MissingPersonQueryParams) {
  const { data } = await apiClient.get<MissingPersonListResponse>(
    "/missing-persons",
    { params }
  );
  return data;
}

export async function getMissingPerson(id: string) {
  const { data } = await apiClient.get<MissingPersonListItem & Record<string, unknown>>(
    `/missing-persons/${id}`
  );
  return data;
}

export async function createMissingPerson(payload: MissingPersonFormValues) {
  const { data } = await apiClient.post("/missing-persons", payload);
  return data;
}

export async function updateMissingPerson(
  id: string,
  payload: MissingPersonFormValues
) {
  const { data } = await apiClient.put(`/missing-persons/${id}`, payload);
  return data;
}

export async function deleteMissingPerson(id: string) {
  const { data } = await apiClient.delete<{ message: string }>(
    `/missing-persons/${id}`
  );
  return data;
}
