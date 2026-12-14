import type { MissingPersonQueryParams } from "@/lib/api/missing-persons";

export const missingPersonKeys = {
  all: ["missing-persons"] as const,
  lists: () => [...missingPersonKeys.all, "list"] as const,
  list: (filters?: MissingPersonQueryParams) =>
    [...missingPersonKeys.lists(), filters ?? {}] as const,
  details: () => [...missingPersonKeys.all, "detail"] as const,
  detail: (id: string) => [...missingPersonKeys.details(), id] as const,
};
