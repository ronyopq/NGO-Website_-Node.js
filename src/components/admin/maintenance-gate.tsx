import Link from "next/link";
import { cookies } from "next/headers";
import { getSessionCookie } from "@/lib/admin/auth";

/** Blocking screen shown when maintenance mode is enabled. */
export async function MaintenanceGate({ enabled, message, children }: { enabled: boolean; message: string; children: React.ReactNode }) {
  if (!enabled) return <>{children}</>;
  const store = await cookies();
  if (store.get(getSessionCookie())?.value) return <>{children}</>;
  return (
    <div className="grid min-h-screen place-items-center bg-green-900 px-4 py-16 text-center text-white">
      <div className="max-w-xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Scheduled maintenance</p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">The website is temporarily unavailable</h1>
        <p className="mt-4 text-white/80">{message}</p>
        <p className="mt-8 text-xs text-white/50">Administrators can sign in to the control centre to disable maintenance mode.</p>
        <Link href="/admin/login" className="mt-4 inline-flex rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white">Admin sign in</Link>
      </div>
    </div>
  );
}
