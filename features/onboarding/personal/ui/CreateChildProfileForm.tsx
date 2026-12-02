"use client";

import { Button } from "@/shared/ui/button";
import { InputGroup } from "@/shared/ui/input-group";
import { useForm, Controller } from "react-hook-form";
import z from "zod";
import { childProfileSchema } from "../schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Header } from "@/shared/ui/layout/header";
import { IChildProfile } from "../types";
import { FileUpload } from "@/shared/ui/image-upload";
import { FilledUserIcon } from "@/shared/ui/icons";
import { Camera, ChevronLeft } from "lucide-react";
import { usePathname } from "next/navigation";

interface ICreateChildProfileFormProps {
  onCancel: () => void;
  onAddChild: (data: IChildProfile) => void;
  initialData?: IChildProfile;
  isLoading?: boolean;
  hideBack?: boolean;
  hideHeader?: boolean;
  showCancelButton?: boolean;
  submitLabel?: string;
}

export default function CreateChildProfileForm({
  onCancel,
  onAddChild,
  initialData,
  isLoading,
  hideBack = false,
  hideHeader = false,
  showCancelButton = false,
  submitLabel,
}: ICreateChildProfileFormProps) {
  const pathname = usePathname();

  const isOnboardingPath = pathname.includes("onboarding");

  const form = useForm<z.infer<typeof childProfileSchema>>({
    resolver: zodResolver(childProfileSchema) as any,
    defaultValues: {
      name: initialData?.name || "",
      age: (initialData?.age as any) || "",
      gender: (initialData?.gender as any) || "",
    },
  });

  const onSubmit = (data: z.infer<typeof childProfileSchema>) => {
    const formattedData: IChildProfile = {
      ...data,
      id: initialData?.id,
      profilePicture: data.profilePicture || undefined,
    };
    onAddChild(formattedData);
  };

  return (
    <div className="space-y-6">
      {!hideBack && (
        <Button
          variant="link"
          onClick={onCancel}
          className="flex items-center gap-1.5 px-0 text-[var(--text-2)] hover:text-[var(--text-1)]"
        >
          <ChevronLeft className="h-5 w-5 text-[var(--coral)]" /> Go back
        </Button>
      )}

      {!hideHeader && (
        <Header title="Create your child's profile" subtitle="Set up a child account" />
      )}

      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        {/* Avatar Upload Row */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--card-line)] bg-[var(--card-fill)] p-4">
            <FileUpload
              value={form.watch("profilePicture")}
              onChange={(file) => {
                form.setValue("profilePicture", file as File);
                form.trigger("profilePicture");
              }}
              accept="image/*"
              className="h-20 w-20 shrink-0 rounded-full"
              previewClassName="h-full w-full rounded-full object-cover"
            >
              {initialData?.imageUrl ? (
                <img
                  src={initialData.imageUrl}
                  alt={initialData.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="group relative flex h-full w-full cursor-pointer items-center justify-center rounded-full border border-dashed border-[var(--accent-border)] bg-[var(--accent-tint)] transition-colors hover:border-[var(--accent)]">
                  <FilledUserIcon className="h-8 w-8 text-[var(--accent)]" />
                  <span className="absolute right-0 bottom-0 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--card-line)] bg-[var(--surface)] text-[var(--text-1)]">
                    <Camera className="h-3 w-3" />
                  </span>
                </div>
              )}
            </FileUpload>

            <div className="min-w-0 space-y-1">
              <div className="text-sm font-bold text-[var(--text-1)]">Profile photo</div>
              <p className="text-xs leading-relaxed text-[var(--text-3)]">
                Optional. Click the avatar to upload a JPG or PNG image for easy identification.
              </p>
            </div>
          </div>

          {form.formState.errors.profilePicture && (
            <p className="text-xs font-medium text-[var(--coral)]">
              {form.formState.errors.profilePicture.message as string}
            </p>
          )}
        </div>

        <InputGroup
          label="Child name"
          placeholder="Enter child's full name"
          {...form.register("name")}
          error={form.formState.errors.name?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputGroup
            label="Age"
            type="number"
            placeholder="Enter age"
            {...form.register("age")}
            error={form.formState.errors.age?.message}
          />
          <Controller
            control={form.control}
            name="gender"
            render={({ field }) => (
              <InputGroup
                label="Gender"
                type="select"
                className="mb-0!"
                options={[
                  { label: "Male", value: "MALE" },
                  { label: "Female", value: "FEMALE" },
                ]}
                error={form.formState.errors.gender?.message}
                {...field}
              />
            )}
          />
        </div>

        <div className="flex items-center gap-3 border-t border-[var(--card-line)] pt-5">
          {showCancelButton && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] px-4 py-3 text-xs font-bold text-[var(--text-1)] transition-colors hover:bg-[var(--card-hover)] disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <Button
            type="submit"
            className={showCancelButton ? "flex-[2]" : "flex-1"}
            disabled={isLoading}
          >
            {isLoading
              ? "Saving..."
              : submitLabel || (initialData ? "Update Profile" : "Pair")}
          </Button>
        </div>
      </form>

      {isOnboardingPath && (
        <div className="flex justify-center">
          <Button onClick={onCancel} variant="link">
            Skip for now
          </Button>
        </div>
      )}
    </div>
  );
}
