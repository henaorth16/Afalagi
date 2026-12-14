import { apiClient } from "@/lib/axios";

export interface AdminCaseItem {
  id: string;
  caseNumber: string;
  caseType: "MISSING" | "FOUND_PERSON";
  status: string;
  isVerified: boolean;
  isVulnerable: boolean;
  fullName: string;
  lastSeenPlace: string;
  lastSeenDate: string;
  createdAt: string;
  reporter: {
    id: string;
    name: string | null;
    email: string;
  };
  _count: {
    sightings: number;
  };
}

export interface AdminSightingItem {
  id: string;
  location: string;
  city: string | null;
  region: string | null;
  seenAt: string;
  description: string;
  photoUrl: string | null;
  reporterName: string | null;
  reporterPhone: string | null;
  status: string;
  createdAt: string;
  missingPerson: {
    id: string;
    fullName: string;
    caseNumber: string;
  };
}

export interface AdminQueueResponse {
  cases: AdminCaseItem[];
  sightings: AdminSightingItem[];
}

export async function getModerationQueue() {
  const { data } = await apiClient.get<AdminQueueResponse>("/admin/queue");
  return data;
}

export async function moderateCase(
  id: string,
  payload: {
    isVerified?: boolean;
    status?: string;
    note?: string;
  }
) {
  const { data } = await apiClient.patch(`/admin/cases/${id}`, payload);
  return data;
}

export async function moderateSighting(
  id: string,
  status: "PENDING" | "VERIFIED" | "FALSE_LEAD" | "RESOLVED"
) {
  const { data } = await apiClient.patch(`/admin/sightings/${id}`, { status });
  return data;
}
