"use client";

import BusinessProfileForm from "@/views/shared-views/profile/BusinessProfileForm";
import ParentProfileForm from "@/views/shared-views/profile/ParentProfileForm";
import { useAuth } from "@/shared/auth/AuthProvider";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isRetailerRole } from "@/entities/user/model/user.schema";

export default function Profile() {
  const { user } = useAuth();
  const router = useRouter();
  const isRetailer = isRetailerRole(user?.businessRole);
  const backHref = isRetailer ? "/devices" : "/dashboard";
  const backLabel = isRetailer ? "Back to devices" : "Back to dashboard";

  return (
    <section className="page active w-full space-y-6" id="page-profile">
      <div>
        <button
          type="button"
          onClick={() => router.push(backHref)}
          className="dd-back-link inline-flex cursor-pointer items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </button>
      </div>

      <div className="mx-auto max-w-3xl">
        {user!.appRole === "BUSINESS" ? <BusinessProfileForm /> : <ParentProfileForm />}
      </div>
    </section>
  );
}
