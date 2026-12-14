import type { MissingPersonQueryParams } from "@/lib/api/missing-persons";

export const missingPersonKeys = {
  all: ["missing-persons"] as const,
  lists: () => [...missingPersonKeys.all, "list"] as const,
  list: (filters?: MissingPersonQueryParams) =>
    [...missingPersonKeys.lists(), filters ?? {}] as const,
  details: () => [...missingPersonKeys.all, "detail"] as const,
  detail: (id: string) => [...missingPersonKeys.details(), id] as const,
};

export const familyKeys = {
  all: ["families"] as const,
  list: () => [...familyKeys.all, "list"] as const,
};

export const adminKeys = {
  all: ["admin"] as const,
  queue: () => [...adminKeys.all, "queue"] as const,
};
