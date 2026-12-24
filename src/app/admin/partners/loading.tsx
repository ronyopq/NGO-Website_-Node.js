import { AdminPageSkeleton } from "@/components/admin/skeleton";

/** Shown instantly while this screen loads, so navigation never freezes. */
export default function Loading() {
  return <AdminPageSkeleton />;
}
