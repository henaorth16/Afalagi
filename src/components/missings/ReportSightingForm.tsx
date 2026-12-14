"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { submitSighting } from "@/lib/api/missing-persons";
import { ApiError } from "@/lib/axios";
import { missingPersonKeys } from "@/lib/query-keys";
import {
  SightingCreateInput,
  sightingCreateSchema,
} from "@/lib/validation-schemas";

export default function ReportSightingForm({
  caseId,
  personName,
}: {
  caseId: string;
  personName: string;
}) {
  const queryClient = useQueryClient();

  const form = useForm<SightingCreateInput>({
    resolver: zodResolver(sightingCreateSchema),
    defaultValues: {
      location: "",
      city: "",
      region: "",
      seenAt: "",
      description: "",
      photoUrl: "",
      reporterName: "",
      reporterPhone: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: SightingCreateInput) => submitSighting(caseId, values),
    onSuccess: async () => {
      form.reset();
      await queryClient.invalidateQueries({
        queryKey: missingPersonKeys.all,
      });
      toast.success(
        "Sighting submitted. Case owners and moderators have been notified."
      );
    },
    onError: (error) => {
      if (error instanceof ApiError && error.details) {
        for (const [field, messages] of Object.entries(error.details)) {
          if (messages?.[0]) {
            form.setError(field as keyof SightingCreateInput, {
              message: messages[0],
            });
          }
        }
      }
      toast.error(
        error instanceof Error ? error.message : "Failed to submit sighting."
      );
    },
  });

  return (
    <Card id="report-sighting">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Eye className="h-4 w-4 text-primary" />
          Report a Sighting for {personName}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          You can submit anonymously or leave a contact number. Your contact
          details remain private to the case owner and moderators.
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exact Sighting Location</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Piassa bus station"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seenAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date / Time Seen</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Region (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Addis Ababa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City / Town (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Arada" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>What did you see?</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Clothing, direction headed, people nearby, or condition..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="reporterName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reporterPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Phone (optional, private)</FormLabel>
                    <FormControl>
                      <Input placeholder="+251 9..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full sm:w-auto"
            >
              {mutation.isPending ? "Submitting Tip..." : "Submit Sighting"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
