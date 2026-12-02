"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CreateChildProfileForm from "@/features/onboarding/personal/ui/CreateChildProfileForm";
import { useParentStore } from "@/shared/stores/user.store";
import { useCreateChild } from "@/entities/children/model/useChildren";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/shared/ui/toast";
import { IChildProfile } from "@/features/onboarding/personal/types";
import { useActiveSubscription } from "@/features/payments/model/usePayments";
import { Skeleton } from "@/shared/ui/skeleton";
import { useAuth } from "@/shared/auth/AuthProvider";
import { ArrowLeft, CreditCard, QrCode, ShieldCheck, UserPlus } from "lucide-react";

export default function AddChildView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const storedParentId = useParentStore((state) => state.parentId);
  const activeParentId = user?.parentId || storedParentId;
  const zoneId = user?.zoneId;
  const { toast } = useToast();

  const { mutateAsync: createChild, isPending: isCreatingChild } = useCreateChild();

  const { data: activeSubscriptionRes, status: subscriptionStatus } = useActiveSubscription(
    zoneId as string
  );

  const [isLoadingSubscription, setIsLoadingSubscription] = useState(true);

  useEffect(() => {
    const subscriptionSettled = subscriptionStatus === "success" || subscriptionStatus === "error";

    if (subscriptionSettled) {
      setIsLoadingSubscription(false);
    }
  }, [subscriptionStatus]);

  useEffect(() => {
    if (!activeSubscriptionRes?.data?.active && !isLoadingSubscription) {
      toast({
        title: "No active subscription",
        message: "You need an active subscription to add a child.",
        type: "error",
      });
    }
  }, [isLoadingSubscription, activeSubscriptionRes, toast]);

  const handleAddChild = async (data: IChildProfile) => {
    if (!activeParentId) {
      toast({ title: "Error", message: "Parent profile not found", type: "error" });
      return;
    }

    try {
      const res: any = await createChild({
        name: data.name,
        age: Number(data.age),
        gender: data.gender as any,
        parentId: activeParentId,
        profilePicture: data.profilePicture as File,
      });

      if (res) {
        queryClient.invalidateQueries({ queryKey: ["children", "parent"] });
        toast({ title: "Success", message: "Child profile created", type: "success" });
        router.push("/children");
      }
    } catch (e: any) {
      toast({
        title: "Error",
        message: e.message || "Failed to create child profile",
        type: "error",
      });
    }
  };

  return (
    <section className="page active space-y-6" id="page-add-child">
      {/* Single Back Link */}
      <div>
        <Link href="/children" className="dd-back-link inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to children
        </Link>
      </div>

      {/* Page Header */}
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1>Add child profile</h1>
            <p>
              Create a dedicated profile for your child to enroll their device and manage safety
              boundaries.
            </p>
          </div>
        </div>
      </div>

      {isLoadingSubscription ? (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="surface space-y-5 rounded-[var(--radius-lg)] p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-3 w-56 rounded" />
              </div>
            </div>
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <Skeleton className="h-80 w-full rounded-[var(--radius-lg)]" />
        </div>
      ) : !activeSubscriptionRes?.data?.active ? (
        <div className="surface flex flex-col items-center justify-center gap-4 rounded-[var(--radius-lg)] border-dashed border-[var(--card-line-strong)] px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--coral-border)] bg-[var(--coral-soft)] text-[var(--coral)]">
            <CreditCard className="h-8 w-8" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="text-lg font-bold text-[var(--text-1)]">Active subscription required</h3>
            <p className="text-xs leading-relaxed text-[var(--text-2)]">
              You need an active Flentra family subscription before adding and monitoring a child
              profile.
            </p>
          </div>
          <Link href="/plans/subscribe" className="btn-primary mt-1">
            Upgrade plan
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          {/* Form Surface */}
          <div className="surface rounded-[var(--radius-lg)] p-6 sm:p-8">
            <div className="mb-6 border-b border-[var(--card-line)] pb-4">
              <h3 className="text-base font-bold text-[var(--text-1)]">Child Details</h3>
              <p className="mt-0.5 text-xs text-[var(--text-3)]">
                Provide your child&apos;s basic information below
              </p>
            </div>

            <CreateChildProfileForm
              onCancel={() => router.push("/children")}
              onAddChild={handleAddChild}
              isLoading={isCreatingChild}
              hideBack
              hideHeader
              showCancelButton
              submitLabel="Create child profile"
            />
          </div>

          {/* Right Column: Setup Guide */}
          <div className="surface flex flex-col justify-between gap-6 rounded-[var(--radius-lg)] p-6">
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-bold text-[var(--text-1)]">How setup works</h4>
                <p className="mt-0.5 text-xs text-[var(--text-3)]">
                  Get your child&apos;s device protected in three simple steps
                </p>
              </div>

              <ol className="space-y-4">
                <li className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[var(--text-1)]">
                      1. Create child profile
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-3)]">
                      Save your child&apos;s name, age, and gender to generate a unique pairing
                      profile.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--info-border)] bg-[var(--info-tint)] text-[var(--cyan)]">
                    <QrCode className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[var(--text-1)]">
                      2. Scan pairing QR code
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-3)]">
                      Open the Flentra Kids app on your child&apos;s phone or tablet and scan the
                      QR code to link their device.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] text-[var(--text-2)]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[var(--text-1)]">
                      3. Manage boundaries
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-3)]">
                      Configure screen-time rules, block apps or websites, and view live location
                      from your dashboard.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-3 text-xs text-[var(--text-2)]">
              Once created, you&apos;ll be redirected to your{" "}
              <strong className="font-semibold text-[var(--text-1)]">Children</strong> list where
              you can immediately pair their device.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
