"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Star, Trash2, Upload } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  FAMILY_RELATIONSHIP_VALUES,
  missingPersonSchema,
  MissingPersonFormValues,
} from "@/lib/validation-schemas";
import {
  createMissingPerson,
  updateMissingPerson,
  uploadPhoto,
} from "@/lib/api/missing-persons";
import { ApiError } from "@/lib/axios";
import { missingPersonKeys } from "@/lib/query-keys";

interface MissingPersonFormProps {
  initialData?: MissingPersonFormValues | null;
}

const RELATIONSHIP_LABELS: Record<
  (typeof FAMILY_RELATIONSHIP_VALUES)[number],
  string
> = {
  PARENT: "Parent",
  SPOUSE: "Spouse",
  SIBLING: "Sibling",
  CHILD: "Child",
  GUARDIAN: "Guardian",
  RELATIVE: "Relative",
  FRIEND: "Friend",
  OTHER: "Other",
};

export default function MissingPersonForm({
  initialData,
}: MissingPersonFormProps) {
  const isEditMode = Boolean(initialData?.id);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const form = useForm<MissingPersonFormValues>({
    resolver: zodResolver(missingPersonSchema),
    defaultValues: initialData ?? {
      caseType: "MISSING",
      fullName: "",
      aliases: "",
      gender: "MALE",
      dob: "",
      estimatedAge: "",
      lastSeenDate: "",
      lastSeenPlace: "",
      lastSeenCity: "",
      lastSeenRegion: "",
      lastSeenCountry: "Ethiopia",
      clothing: "",
      physicalMarks: "",
      description: "",
      reward: "",
      photoUrl: "",
      isVulnerable: false,
      photos: [],
      familyContact: {
        fullName: "",
        relationship: "RELATIVE",
        phone: "",
        altPhone: "",
        consentToPublish: false,
      },
    },
  });

  const photos = useWatch({ control: form.control, name: "photos" }) ?? [];

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      uploadPhoto(file, (percent) => setUploadProgress(percent)),
    onSuccess: (uploaded) => {
      const current = form.getValues("photos") ?? [];
      const next = [
        ...current,
        {
          url: uploaded.url,
          caption: "",
          isPrimary: current.length === 0,
        },
      ];
      form.setValue("photos", next, { shouldDirty: true });
      if (next.length === 1 || !form.getValues("photoUrl")) {
        form.setValue("photoUrl", uploaded.url, { shouldDirty: true });
      }
      setUploadProgress(null);
      toast.success("Photo uploaded.");
    },
    onError: (error) => {
      setUploadProgress(null);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload photo."
      );
    },
  });

  const submitMutation = useMutation({
    mutationFn: (values: MissingPersonFormValues) => {
      if (isEditMode && initialData?.id) {
        return updateMissingPerson(initialData.id, values);
      }
      return createMissingPerson(values);
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: missingPersonKeys.all });
      toast.success(
        isEditMode ? "Case updated successfully." : "Report submitted successfully."
      );
      const targetId = saved?.id || initialData?.id;
      router.push(targetId ? `/missings/${targetId}` : "/dashboard");
      router.refresh();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.details) {
        for (const [field, messages] of Object.entries(error.details)) {
          if (messages?.[0]) {
            form.setError(field as keyof MissingPersonFormValues, {
              message: messages[0],
            });
          }
        }
      }
      toast.error(
        error instanceof Error ? error.message : "Failed to submit. Try again."
      );
    },
  });

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    uploadMutation.mutate(file);
  }

  function setPrimaryPhoto(index: number) {
    const updated = photos.map((photo, idx) => ({
      ...photo,
      isPrimary: idx === index,
    }));
    form.setValue("photos", updated, { shouldDirty: true });
    if (updated[index]) {
      form.setValue("photoUrl", updated[index].url, { shouldDirty: true });
    }
  }

  function removePhoto(index: number) {
    const filtered = photos.filter((_, idx) => idx !== index);
    const normalized = filtered.map((photo, idx) => ({
      ...photo,
      isPrimary: filtered.some((p) => p.isPrimary)
        ? photo.isPrimary
        : idx === 0,
    }));
    form.setValue("photos", normalized, { shouldDirty: true });
    const primary = normalized.find((p) => p.isPrimary) ?? normalized[0];
    form.setValue("photoUrl", primary?.url ?? "", { shouldDirty: true });
  }

  function onSubmit(values: MissingPersonFormValues) {
    submitMutation.mutate(values);
  }

  return (
    <div className="max-w-2xl my-10 mx-auto px-4">
      <div className="p-6 sm:p-8 rounded-xl border border-border bg-card">
        <div className="mb-8 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
            {isEditMode
              ? "Edit case record"
              : "Report missing or found person"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Provide accurate identifying details, last known location, and a
            family contact to help communities verify and respond safely
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Case Classification & Identity */}
            <section className="space-y-4">
              <h2 className="text-base font-medium border-b border-border pb-2 text-foreground">
                Case type and identity
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="caseType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select case type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MISSING">Missing person</SelectItem>
                          <SelectItem value="FOUND_PERSON">
                            Found person (seeking family)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MALE">Male</SelectItem>
                          <SelectItem value="FEMALE">Female</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                          <SelectItem value="UNKNOWN">Unknown</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="aliases"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nicknames / aliases (optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Comma-separated"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of birth (optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estimatedAge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated age (if DOB unknown)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={130}
                          placeholder="14"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="isVulnerable"
                render={({ field }) => (
                  <FormItem className="flex items-start gap-3 rounded-lg border border-border p-3 bg-secondary">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                    </FormControl>
                    <div className="space-y-0.5">
                      <FormLabel className="cursor-pointer">
                        High-priority / vulnerable person
                      </FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Check if this case involves a minor, elderly person, or
                        urgent medical condition.
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </section>

            {/* Location & Timeline */}
            <section className="space-y-4">
              <h2 className="text-base font-medium border-b border-border pb-2 text-foreground">
                Last seen / discovery details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lastSeenDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last seen date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastSeenCountry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Ethiopia" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lastSeenRegion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Region / state (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Addis Ababa, Oromia" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastSeenCity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City / town (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Bole, Adama" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="lastSeenPlace"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specific place / landmark</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Near Bole Medhanialem, Addis Ababa"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Physical Details & Reward */}
            <section className="space-y-4">
              <h2 className="text-base font-medium border-b border-border pb-2 text-foreground">
                Identifying features and notes
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="clothing"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clothing description (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="What they were wearing" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="physicalMarks"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Physical marks (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Scars, birthmarks, glasses" {...field} />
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
                    <FormLabel>Circumstances / additional info (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Languages spoken, medical notes, or context"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reward"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reward in ETB (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Amount in ETB"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Photos */}
            <section className="space-y-4">
              <h2 className="text-base font-medium border-b border-border pb-2 text-foreground">
                Photos
              </h2>

              <div className="rounded-xl border border-dashed border-border p-4 bg-secondary space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ImagePlus
                      className="h-4 w-4 text-text-muted shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>Upload JPEG, PNG, or WebP images (max 4 MB each)</span>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 h-9 text-sm font-medium cursor-pointer hover:bg-muted transition-colors duration-150">
                    <Upload className="h-4 w-4" strokeWidth={1.5} />
                    <span>
                      {uploadMutation.isPending ? "Uploading" : "Choose photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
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

                {photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {photos.map((photo, index) => (
                      <div
                        key={`${photo.url}-${index}`}
                        className="rounded-lg border border-border overflow-hidden bg-white"
                      >
                        <img
                          src={photo.url}
                          alt={`Uploaded photo ${index + 1}`}
                          className="w-full h-28 object-cover"
                        />
                        <div className="p-2 flex items-center justify-between gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant={photo.isPrimary ? "default" : "ghost"}
                            className="h-7 px-2 text-xs"
                            onClick={() => setPrimaryPhoto(index)}
                          >
                            <Star className="h-3 w-3" strokeWidth={1.5} />
                            {photo.isPrimary ? "Primary" : "Set primary"}
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Remove photo"
                            onClick={() => removePhoto(index)}
                          >
                            <Trash2
                              className="h-3.5 w-3.5 text-destructive"
                              strokeWidth={1.5}
                            />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <FormField
                control={form.control}
                name="photoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>External photo URL (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://example.com/photo.jpg"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Family Contact */}
            <section className="space-y-4">
              <div>
                <h2 className="text-base font-medium border-b border-border pb-2 text-foreground">
                  Family / next-of-kin contact (optional)
                </h2>
                <p className="text-xs text-muted-foreground mt-2">
                  Stored securely for case verification. Only displayed publicly
                  if you check consent below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="familyContact.fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact name</FormLabel>
                      <FormControl>
                        <Input placeholder="Family member name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="familyContact.relationship"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relationship</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FAMILY_RELATIONSHIP_VALUES.map((rel) => (
                            <SelectItem key={rel} value={rel}>
                              {RELATIONSHIP_LABELS[rel]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="familyContact.phone"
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
                  name="familyContact.altPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alternate phone (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Backup number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="familyContact.consentToPublish"
                render={({ field }) => (
                  <FormItem className="flex items-start gap-3 rounded-lg border border-border p-3 bg-secondary">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                    </FormControl>
                    <div className="space-y-0.5">
                      <FormLabel className="cursor-pointer">
                        Display this contact publicly on the case page
                      </FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Allows anyone with information to call the family directly.
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </section>

            <Button
              type="submit"
              className="w-full"
              disabled={submitMutation.isPending || uploadMutation.isPending}
            >
              {submitMutation.isPending
                ? isEditMode
                  ? "Updating"
                  : "Submitting"
                : isEditMode
                ? "Save changes"
                : "Submit case report"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
