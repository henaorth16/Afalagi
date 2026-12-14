import { apiClient } from "@/lib/axios";
import type {
  MissingPersonFormValues,
  SightingCreateInput,
} from "@/lib/validation-schemas";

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
  aliases: string[];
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
  mine?: "true" | "false";
  page?: number;
  limit?: number;
}

export interface UploadResponse {
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  storage: "cloudinary" | "local";
  publicId?: string;
}

export async function getMissingPersons(params?: MissingPersonQueryParams) {
  const { data } = await apiClient.get<MissingPersonListResponse>(
    "/missing-persons",
    { params }
  );
  return data;
}

export async function getMissingPerson(id: string) {
  const { data } = await apiClient.get<
    MissingPersonListItem & Record<string, unknown>
  >(`/missing-persons/${id}`);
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

export async function updateMissingPersonStatus(
  id: string,
  payload: {
    status: "ACTIVE" | "FOUND" | "REUNITED" | "CLOSED";
    note?: string;
  }
) {
  const { data } = await apiClient.patch(
    `/missing-persons/${id}/status`,
    payload
  );
  return data;
}

export async function submitSighting(
  caseId: string,
  payload: SightingCreateInput
) {
  const { data } = await apiClient.post(
    `/missing-persons/${caseId}/sightings`,
    payload
  );
  return data;
}

export async function deleteMissingPerson(id: string) {
  const { data } = await apiClient.delete<{ message: string }>(
    `/missing-persons/${id}`
  );
  return data;
}

export async function uploadFile(
  file: File,
  purpose: "photo" | "evidence" = "photo",
  onProgress?: (percent: number) => void
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("purpose", purpose);

  const { data } = await apiClient.post<UploadResponse>("/uploads", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });

  return data;
}

export async function uploadPhoto(
  file: File,
  onProgress?: (percent: number) => void
) {
  return uploadFile(file, "photo", onProgress);
}

export async function uploadEvidence(
  file: File,
  onProgress?: (percent: number) => void
) {
  return uploadFile(file, "evidence", onProgress);
}
