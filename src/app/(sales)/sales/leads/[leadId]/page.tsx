import { Suspense } from "react";
import SalesLeadDetail from "@/components/sales/salesLeadDetail";

export default function SalesLeadDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-gray-500">
          Loading lead details...
        </div>
      }
    >
      <SalesLeadDetail />
    </Suspense>
  );
}
