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
    <div className="max-w-2xl my-8 mx-auto p-6 sm:p-8 rounded-2xl border border-border bg-card">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">
          {isEditMode
            ? "Edit Case Record"
            : "Report Missing or Found Person"}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Provide accurate identifying details, last known location, and a
          family contact to help communities verify and respond safely.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Section 1: Case Classification & Identity */}
          <section className="space-y-4">
            <h3 className="text-base font-semibold border-b border-border pb-2">
              1. Case Type & Identity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="caseType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select case type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MISSING">Missing Person</SelectItem>
                        <SelectItem value="FOUND_PERSON">
                          Found Person (Seeking Family)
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
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter full name" {...field} />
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
                    <FormLabel>Nicknames / Aliases (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Comma-separated, e.g. Abebe, Abi"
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
                    <FormLabel>Date of Birth (optional)</FormLabel>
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
                    <FormLabel>Estimated Age (if DOB unknown)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={130}
                        placeholder="e.g. 14"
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
                <FormItem className="flex items-start gap-3 rounded-lg border border-border p-3 bg-background/50">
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
                      High-Priority / Vulnerable Person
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

          {/* Section 2: Location & Timeline */}
          <section className="space-y-4">
            <h3 className="text-base font-semibold border-b border-border pb-2">
              2. Last Seen / Discovery Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="lastSeenDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Seen Date</FormLabel>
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
                      <Input placeholder="e.g. Ethiopia" {...field} />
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
                    <FormLabel>Region / State (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Addis Ababa, Oromia" {...field} />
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
                    <FormLabel>City / Town (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Bole, Adama" {...field} />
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
                  <FormLabel>Specific Place / Landmark</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Near Bole Medhanialem, Addis Ababa"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>

          {/* Section 3: Physical Details & Reward */}
          <section className="space-y-4">
            <h3 className="text-base font-semibold border-b border-border pb-2">
              3. Identifying Features & Notes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="clothing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Clothing Description (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="What were they wearing?" {...field} />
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
                    <FormLabel>Physical Marks (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Scars, birthmarks, glasses..." {...field} />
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
                  <FormLabel>Circumstances / Additional Info (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Languages spoken, medical notes, or context around disappearance..."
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
                      placeholder="Enter amount in ETB"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>

          {/* Section 4: Photos */}
          <section className="space-y-4">
            <h3 className="text-base font-semibold border-b border-border pb-2">
              4. Photos
            </h3>

            <div className="rounded-xl border border-dashed border-border p-4 bg-background/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ImagePlus className="h-5 w-5 text-primary" />
                  <span>Upload JPEG, PNG, or WebP images (max 4 MB each)</span>
                </div>
                <label className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-secondary px-3 py-2 text-sm font-medium cursor-pointer hover:bg-secondary/80">
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploadMutation.isPending ? "Uploading..." : "Choose Photo"}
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
                <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {photos.map((photo, index) => (
                    <div
                      key={`${photo.url}-${index}`}
                      className="rounded-lg border border-border overflow-hidden bg-background"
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
                          <Star className="h-3 w-3" />
                          {photo.isPrimary ? "Primary" : "Set Primary"}
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label="Remove photo"
                          onClick={() => removePhoto(index)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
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
                  <FormLabel>Or External Photo URL (optional)</FormLabel>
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

          {/* Section 5: Family Contact */}
          <section className="space-y-4">
            <div>
              <h3 className="text-base font-semibold border-b border-border pb-2">
                5. Family / Next-of-Kin Contact (optional)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Stored securely for case verification. Only displayed publicly if
                you check consent below.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="familyContact.fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Name</FormLabel>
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
                    <FormLabel>Primary Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+251 9..." {...field} />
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
                    <FormLabel>Alternate Phone (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional backup number" {...field} />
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
                <FormItem className="flex items-start gap-3 rounded-lg border border-border p-3 bg-background/50">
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
                ? "Updating..."
                : "Submitting..."
              : isEditMode
              ? "Save Changes"
              : "Submit Case Report"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
