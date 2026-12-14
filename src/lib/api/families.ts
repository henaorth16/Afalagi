import { apiClient } from "@/lib/axios";
import type { FamilyCreateInput } from "@/lib/validation-schemas";

export interface FamilyMemberSummary {
  id: string;
  caseNumber: string;
  fullName: string;
  caseType: "MISSING" | "FOUND_PERSON";
  status: string;
  lastSeenPlace: string;
}

export interface FamilyItem {
  id: string;
  familyName: string;
  originRegion: string | null;
  originCity: string | null;
  currentLocation: string | null;
  primaryPhone: string | null;
  secondaryPhone: string | null;
  email: string | null;
  preferredLanguage: string | null;
  notes: string | null;
  createdAt: string;
  members: FamilyMemberSummary[];
}

export async function getFamilies() {
  const { data } = await apiClient.get<{ data: FamilyItem[] }>("/families");
  return data.data;
}

export async function createFamily(payload: FamilyCreateInput) {
  const { data } = await apiClient.post<FamilyItem>("/families", payload);
  return data;
}

export async function updateFamily(
  id: string,
  payload: {
    linkMemberId?: string;
    unlinkMemberId?: string;
    familyName?: string;
    originRegion?: string | null;
    originCity?: string | null;
    currentLocation?: string | null;
    primaryPhone?: string | null;
    notes?: string | null;
  }
) {
  const { data } = await apiClient.patch<FamilyItem>(`/families/${id}`, payload);
  return data;
}

export async function deleteFamily(id: string) {
  const { data } = await apiClient.delete<{ message: string }>(
    `/families/${id}`
  );
  return data;
}
