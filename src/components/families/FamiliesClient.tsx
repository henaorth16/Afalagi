"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link2, Trash2, Unlink, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CaseStatusBadge } from "@/components/missings/CaseStatusBadge";
import {
  createFamily,
  deleteFamily,
  getFamilies,
  updateFamily,
} from "@/lib/api/families";
import { getMissingPersons } from "@/lib/api/missing-persons";
import { familyKeys, missingPersonKeys } from "@/lib/query-keys";
import { familyCreateSchema } from "@/lib/validation-schemas";
import { z } from "zod";

const familyFormSchema = familyCreateSchema.omit({ memberIds: true });
type FamilyFormValues = z.infer<typeof familyFormSchema>;

export default function FamiliesClient() {
  const queryClient = useQueryClient();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const form = useForm<FamilyFormValues>({
    resolver: zodResolver(familyFormSchema),
    defaultValues: {
      familyName: "",
      originRegion: "",
      originCity: "",
      currentLocation: "",
      primaryPhone: "",
      secondaryPhone: "",
      email: "",
      preferredLanguage: "",
      notes: "",
    },
  });

  const { data: families = [], isLoading } = useQuery({
    queryKey: familyKeys.list(),
    queryFn: getFamilies,
  });

  const { data: myCasesData } = useQuery({
    queryKey: missingPersonKeys.list({ mine: "true", limit: 50 }),
    queryFn: () => getMissingPersons({ mine: "true", limit: 50 }),
  });

  const myCases = myCasesData?.data ?? [];

  const createMutation = useMutation({
    mutationFn: (values: FamilyFormValues) =>
      createFamily({ ...values, memberIds: [] }),
    onSuccess: async () => {
      form.reset();
      await queryClient.invalidateQueries({ queryKey: familyKeys.all });
      toast.success("Family group created");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to create family group"
      );
    },
  });

  const linkMutation = useMutation({
    mutationFn: ({
      familyId,
      linkMemberId,
      unlinkMemberId,
    }: {
      familyId: string;
      linkMemberId?: string;
      unlinkMemberId?: string;
    }) => updateFamily(familyId, { linkMemberId, unlinkMemberId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: familyKeys.all });
      toast.success("Family members updated");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to update family links"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFamily(id),
    onSuccess: async () => {
      setConfirmDeleteId(null);
      await queryClient.invalidateQueries({ queryKey: familyKeys.all });
      toast.success("Family group deleted");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete family group"
      );
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Create Family Form */}
      <Card className="lg:col-span-1 h-fit">
        <CardHeader>
          <CardTitle className="text-base">Create family group</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((values) =>
                createMutation.mutate(values)
              )}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="familyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Family name</FormLabel>
                    <FormControl>
                      <Input placeholder="Bekele household" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="originRegion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Origin region</FormLabel>
                      <FormControl>
                        <Input placeholder="Amhara" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="originCity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Origin city</FormLabel>
                      <FormControl>
                        <Input placeholder="Gondar" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="currentLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current location (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Current city or area" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="primaryPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+251 9" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredLanguage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <FormControl>
                        <Input placeholder="Amharic" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Context about separated relatives"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Creating" : "Create family group"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Family List */}
      <div className="lg:col-span-2 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-36 rounded-xl border border-border bg-secondary" />
            <div className="h-36 rounded-xl border border-border bg-secondary" />
          </div>
        ) : families.length === 0 ? (
          <Card className="p-8 text-center space-y-2">
            <Users
              className="h-8 w-8 text-text-muted mx-auto"
              strokeWidth={1.5}
            />
            <p className="font-medium text-foreground">
              No family groups created yet
            </p>
            <p className="text-sm text-muted-foreground">
              Group related missing or found person cases under one family
              profile for coordinated searches.
            </p>
          </Card>
        ) : (
          families.map((family) => {
            const linkedIds = new Set(family.members.map((m) => m.id));
            const linkableCases = myCases.filter((c) => !linkedIds.has(c.id));
            const isConfirming = confirmDeleteId === family.id;

            return (
              <Card key={family.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {family.familyName}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {[family.originCity, family.originRegion]
                        .filter(Boolean)
                        .join(", ") || "Origin unspecified"}
                      {family.primaryPhone ? ` · ${family.primaryPhone}` : ""}
                      {family.preferredLanguage
                        ? ` · ${family.preferredLanguage}`
                        : ""}
                    </p>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(family.id)}
                      >
                        Confirm
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${family.familyName}`}
                      onClick={() => setConfirmDeleteId(family.id)}
                    >
                      <Trash2
                        className="h-4 w-4 text-destructive"
                        strokeWidth={1.5}
                      />
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="space-y-4 text-sm">
                  {family.notes && (
                    <p className="text-muted-foreground">{family.notes}</p>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground tabular-nums">
                      Linked cases ({family.members.length})
                    </p>

                    {family.members.length > 0 ? (
                      <div className="space-y-2">
                        {family.members.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border p-3"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Link
                                href={`/missings/${member.id}`}
                                className="font-medium hover:text-primary transition-colors duration-150 truncate"
                              >
                                {member.fullName}
                              </Link>
                              <CaseStatusBadge status={member.status} />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={linkMutation.isPending}
                              onClick={() =>
                                linkMutation.mutate({
                                  familyId: family.id,
                                  unlinkMemberId: member.id,
                                })
                              }
                            >
                              <Unlink className="h-3.5 w-3.5" strokeWidth={1.5} />
                              Unlink
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No cases linked to this family yet
                      </p>
                    )}
                  </div>

                  {linkableCases.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      <Link2
                        className="h-4 w-4 text-text-muted shrink-0"
                        strokeWidth={1.5}
                      />
                      <Select
                        value=""
                        onValueChange={(caseId) =>
                          linkMutation.mutate({
                            familyId: family.id,
                            linkMemberId: caseId,
                          })
                        }
                      >
                        <SelectTrigger size="sm" className="w-full text-xs">
                          <SelectValue placeholder="Link a reported case" />
                        </SelectTrigger>
                        <SelectContent>
                          {linkableCases.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.fullName} (#{c.caseNumber.slice(-6)})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
