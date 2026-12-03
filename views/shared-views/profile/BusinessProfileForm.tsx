"use client";

import { useState, useEffect } from "react";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { ImageUpload } from "@/shared/ui/image-upload";
import { Loader } from "@/shared/ui/loader";
import { Skeleton } from "@/shared/ui/skeleton";
import { LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { ConfirmationModal } from "@/shared/ui/Modal/Modals/ConfirmationModal";
import { useLogout } from "@/features/auth/model/useLogout";
import { useGetFullBusinessDetails } from "@/features/onboarding/business/model/useGetBusinessDetails";
import z from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Country, State } from "country-state-city";
import { useToast } from "@/shared/ui/toast";
import { useUserProfile, useUpdateProfile } from "@/entities/user/model/useUserProfile";
import { Business } from "@/entities/business/types";
import { useAuth } from "@/shared/auth/AuthProvider";
import { UserProfile } from "@/entities/user";
import ChangePasswordModal from "@/features/auth/ui/ChangePasswordForm";

const BusinessProfileSchema = z.object({
  profilePicture: z.union([z.instanceof(File), z.string()]).nullable(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().optional(),
});

type BusinessProfileFormValues = z.infer<typeof BusinessProfileSchema>;

function formatRoleLabel(role?: string | null) {
  if (!role) return "";
  const formatted = role.replace(/_/g, " ").toLowerCase();
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export default function BusinessProfileForm() {
  const { business, isLoadingBusiness, isLoadingBusinessProfile } = useGetFullBusinessDetails();
  const { user } = useAuth();
  const { data: userProfile, isLoading: isLoadingUserProfile } = useUserProfile();

  if (isLoadingBusiness || isLoadingBusinessProfile || isLoadingUserProfile) {
    return <BusinessProfileFormSkeleton />;
  }

  return <BusinessProfileFormInner business={business} userProfile={userProfile} authUser={user} />;
}

function BusinessProfileFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="surface flex items-center gap-5 rounded-[var(--radius-lg)] p-6">
        <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-36" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-6 w-40 rounded-full" />
          </div>
        </div>
      </div>
      <div className="surface space-y-5 rounded-[var(--radius-lg)] p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-[var(--radius-lg)]" />
    </div>
  );
}

function BusinessProfileFormInner({
  business,
  userProfile,
  authUser,
}: {
  business: Business | null | undefined;
  userProfile: UserProfile | null | undefined;
  authUser: any;
}) {
  const { mutateAsync: updateProfile, isPending: isUpdatingProfile } = useUpdateProfile();

  const { toast } = useToast();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const [showSignOut, setShowSignOut] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const initialImageUrl = userProfile?.imageUrl ?? authUser?.imageUrl ?? null;
  const initialFirstName = userProfile?.firstName || authUser?.firstName || "";
  const initialLastName = userProfile?.lastName || authUser?.lastName || "";
  const initialEmail = userProfile?.email || authUser?.email || business?.email || "";
  const displayRole = formatRoleLabel(
    userProfile?.businessRole || authUser?.businessRole || userProfile?.role
  );

  // Resolve human-readable country & state names for read-only display
  const resolvedCountryObj = business?.country
    ? Country.getAllCountries().find(
        (c) =>
          c.isoCode === business.country ||
          c.name.toLowerCase() === business.country.toLowerCase()
      )
    : undefined;
  const displayCountry = resolvedCountryObj?.name || business?.country || "-";
  const resolvedStateObj =
    resolvedCountryObj && business?.state
      ? State.getStatesOfCountry(resolvedCountryObj.isoCode).find(
          (s) =>
            s.isoCode === business.state ||
            s.name.toLowerCase() === business.state.toLowerCase()
        )
      : undefined;
  const displayState = resolvedStateObj?.name || business?.state || "-";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
  } = useForm<BusinessProfileFormValues>({
    resolver: zodResolver(BusinessProfileSchema),
    defaultValues: {
      profilePicture: initialImageUrl,
      firstName: initialFirstName,
      lastName: initialLastName,
      email: initialEmail,
    },
  });

  useEffect(() => {
    if (userProfile?.firstName) setValue("firstName", userProfile.firstName);
    if (userProfile?.lastName) setValue("lastName", userProfile.lastName);

    const emailToSet = userProfile?.email || authUser?.email || business?.email || "";
    if (emailToSet) setValue("email", emailToSet);
  }, [business, userProfile, authUser, setValue]);

  useEffect(() => {
    const currentImg = userProfile?.imageUrl ?? authUser?.imageUrl ?? null;
    setValue("profilePicture", currentImg);
  }, [userProfile?.imageUrl, authUser?.imageUrl, setValue]);

  const onSubmit = async (data: BusinessProfileFormValues) => {
    try {
      await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        ...(data.profilePicture instanceof File ? { profilePicture: data.profilePicture } : {}),
      });

      toast({ title: "Profile updated successfully", type: "success" });
    } catch (error: any) {
      toast({ title: error?.message || "Failed to update profile", type: "error" });
    }
  };

  const isUpdating = isUpdatingProfile;
  const fullName = [initialFirstName, initialLastName].filter(Boolean).join(" ") || "Account Profile";

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1>Account Profile</h1>
            <p>Manage your account identity and security settings.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Identity & Zone Summary Card */}
        <div className="surface dd-hero">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <Controller
              name="profilePicture"
              control={control}
              render={({ field }) => (
                <ImageUpload
                  value={field.value}
                  onChange={(file) => field.onChange(file)}
                  className="h-24 w-24 shrink-0 rounded-full border-none shadow-sm"
                  previewClassName="h-24 w-24 rounded-full"
                >
                  <div className="flex h-full w-full items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-tint)] text-xl font-bold text-[var(--accent)]">
                    {(initialFirstName?.[0] || "") + (initialLastName?.[0] || "") || "U"}
                  </div>
                </ImageUpload>
              )}
            />

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <h2 className="text-xl font-extrabold tracking-tight text-[var(--text-1)]">
                  {fullName}
                </h2>
                {displayRole && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    <ShieldCheck className="h-3 w-3" />
                    {displayRole}
                  </span>
                )}
              </div>

              {userProfile?.id && (
                <p className="mt-1 font-mono text-xs text-[var(--text-3)]">ID: {userProfile.id}</p>
              )}
            </div>
          </div>
        </div>

        {/* Account Details Card (from /users/user response) */}
        <div className="surface space-y-5 rounded-[var(--radius-lg)] p-6">
          <div className="border-b border-[var(--card-line)] pb-3.5">
            <h3 className="text-sm font-bold text-[var(--text-1)]">Account Information</h3>
            <p className="mt-0.5 text-xs text-[var(--text-3)]">
              Details loaded directly from your user profile
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Input
                label="First Name"
                placeholder="Enter first name"
                {...register("firstName")}
              />
              {errors.firstName?.message && (
                <p className="text-xs font-medium text-[var(--coral)]">{errors.firstName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Input
                label="Last Name"
                placeholder="Enter last name"
                {...register("lastName")}
              />
              {errors.lastName?.message && (
                <p className="text-xs font-medium text-[var(--coral)]">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {initialEmail && (
              <Input
                label="Email Address"
                type="email"
                {...register("email")}
                disabled
                className="cursor-not-allowed opacity-70"
              />
            )}
            <Input
              label="Business Role"
              value={userProfile?.businessRole || userProfile?.role || "-"}
              disabled
              className="cursor-not-allowed opacity-70"
            />
          </div>
        </div>

        {/* Organization Details Card (read-only) */}
        {business?.id && (
          <div className="surface space-y-5 rounded-[var(--radius-lg)] p-6">
            <div className="border-b border-[var(--card-line)] pb-3.5">
              <h3 className="text-sm font-bold text-[var(--text-1)]">Organisation Details</h3>
              <p className="mt-0.5 text-xs text-[var(--text-3)]">
                Business name and physical location (read-only)
              </p>
            </div>

            <div className="grid gap-5">
              <Input
                label="Business name"
                value={business.name || "-"}
                disabled
                className="cursor-not-allowed opacity-70"
              />
              <Input
                label="Address"
                value={business.address || "-"}
                disabled
                className="cursor-not-allowed opacity-70"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Country"
                  value={displayCountry}
                  disabled
                  className="cursor-not-allowed opacity-70"
                />
                <Input
                  label="State"
                  value={displayState}
                  disabled
                  className="cursor-not-allowed opacity-70"
                />
              </div>
            </div>
          </div>
        )}

        {/* Security Card */}
        <div className="surface flex w-full items-center gap-5 rounded-[var(--radius-lg)] p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-[var(--text-1)]">Password &amp; Security</h3>
            <p className="mt-0.5 text-xs text-[var(--text-3)]">
              Update your account password to keep your workspace secure.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 px-4 text-xs font-semibold"
            onClick={() => setShowChangePassword(true)}
          >
            Change password
          </Button>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
          <Button
            type="button"
            variant="ghost"
            className="group px-0 text-destructive hover:bg-transparent hover:text-destructive"
            onClick={() => setShowSignOut(true)}
            disabled={isLoggingOut}
          >
            <div className="flex items-center justify-center rounded-full bg-destructive/10 p-2.5 transition-colors duration-300 group-hover:bg-destructive">
              <LogOut className="h-4 w-4 text-destructive transition-colors duration-300 group-hover:text-destructive-foreground" />
            </div>
            <span className="font-medium">
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </span>
          </Button>

          <Button
            type="submit"
            className="h-12 w-full rounded-xl px-8 text-sm font-semibold sm:w-auto"
            disabled={isUpdating}
          >
            {isUpdating ? <Loader size="sm" className="[&_svg]:text-background" /> : "Save Changes"}
          </Button>
        </div>
      </form>

      <ConfirmationModal
        open={showSignOut}
        onOpenChange={setShowSignOut}
        title="Are you sure you want to sign out?"
        confirmText="Sign out"
        onConfirm={logout}
        variant="destructive"
        loading={isLoggingOut}
        loadingText="Signing out..."
      />

      <ChangePasswordModal open={showChangePassword} onOpenChange={setShowChangePassword} />
    </div>
  );
}
