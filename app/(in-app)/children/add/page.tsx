import type { Metadata } from "next";
import AddChildView from "@/features/child-profile/ui/AddChildView";

export const metadata: Metadata = {
  title: "Add Child Profile — Flentra",
  description:
    "Create a new child profile on Flentra to begin monitoring and protecting your child's digital activity. Enter your child's name, age, and gender to set up their account.",
};

export default function AddChildPage() {
  return <AddChildView />;
}
