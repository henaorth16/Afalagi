"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, Paperclip, Trash2, Upload } from "lucide-react";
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
import { submitSighting, uploadEvidence } from "@/lib/api/missing-persons";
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
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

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

  const evidenceUrl = useWatch({ control: form.control, name: "photoUrl" });

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      uploadEvidence(file, (percent) => setUploadProgress(percent)),
    onSuccess: (uploaded) => {
      form.setValue("photoUrl", uploaded.url, { shouldDirty: true });
      setUploadedName(uploaded.filename);
      setUploadProgress(null);
      toast.success("Evidence file uploaded");
    },
    onError: (error) => {
      setUploadProgress(null);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to upload evidence file"
      );
    },
  });

  const mutation = useMutation({
    mutationFn: (values: SightingCreateInput) => submitSighting(caseId, values),
    onSuccess: async () => {
      form.reset();
      setUploadedName(null);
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
        error instanceof Error ? error.message : "Failed to submit sighting"
      );
    },
  });

  function handleEvidenceSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    uploadMutation.mutate(file);
  }

  return (
    <Card id="report-sighting">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Eye className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          Report a sighting for {personName}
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
                    <FormLabel>Exact sighting location</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Piassa bus station"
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
                    <FormLabel>Date seen</FormLabel>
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
                      <Input placeholder="Addis Ababa" {...field} />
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
                    <FormLabel>City / town (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Arada" {...field} />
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
                  <FormLabel>What did you see</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Clothing, direction headed, people nearby, or condition"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Optional Evidence Upload */}
            <div className="rounded-lg border border-dashed border-border p-4 bg-secondary space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Paperclip
                    className="h-4 w-4 text-text-muted shrink-0"
                    strokeWidth={1.5}
                  />
                  <span>
                    Optional photo or evidence file (Image, PDF, Audio, Video,
                    max 10 MB)
                  </span>
                </div>
                <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 h-9 text-xs font-medium cursor-pointer hover:bg-muted transition-colors duration-150">
                  <Upload className="h-4 w-4" strokeWidth={1.5} />
                  <span>
                    {uploadMutation.isPending ? "Uploading" : "Attach file"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,audio/*,video/*"
                    onChange={handleEvidenceSelect}
                    disabled={uploadMutation.isPending}
                    className="sr-only"
                  />
                </label>
              </div>

              {uploadProgress !== null && (
                <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                  <div
                    className="h-full bg-primary transition-[width] duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {evidenceUrl && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs">
                  <a
                    href={evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary font-medium truncate hover:underline"
                  >
                    {uploadedName || evidenceUrl}
                  </a>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Remove attached evidence"
                    onClick={() => {
                      form.setValue("photoUrl", "", { shouldDirty: true });
                      setUploadedName(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" strokeWidth={1.5} />
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="reporterName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your name (optional)</FormLabel>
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
                    <FormLabel>Your phone (optional, private)</FormLabel>
                    <FormControl>
                      <Input placeholder="+251 9" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              disabled={mutation.isPending || uploadMutation.isPending}
              className="w-full sm:w-auto"
            >
              {mutation.isPending ? "Submitting" : "Submit sighting"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
