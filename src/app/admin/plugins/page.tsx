import fs from "node:fs";
import { requirePerm } from "@/lib/admin/auth";
import { Alert, Badge, Card, PageHeader, Table, Td } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plugins & Modules" };

const MODULE_MAP: { name: string; role: string; href: string; enabled: boolean }[] = [
  { name: "Role-Based Access Control", role: "Permission matrix, action guards, role builder", href: "/admin/roles", enabled: true },
  { name: "User & Session Manager", role: "Accounts, departments, sessions, password policy", href: "/admin/users", enabled: true },
  { name: "Approval Workflow", role: "Draft → submitted → review → approved → published", href: "/admin/approvals", enabled: true },
  { name: "Backup & Recovery", role: "pg_dump archives, verification, restore, schedule", href: "/admin/backups", enabled: true },
  { name: "Security Center", role: "Rate limiting, lockouts, maintenance mode, 2FA", href: "/admin/security", enabled: true },
  { name: "Audit Log", role: "Immutable activity trail with before/after values", href: "/admin/audit", enabled: true },
  { name: "Analytics Collector", role: "First-party page-view tracking and reporting", href: "/admin/analytics", enabled: true },
  { name: "Import / Export", role: "JSON & CSV export, validated imports", href: "/admin/import-export", enabled: true },
  { name: "Notification Centre", role: "Role and user targeted alerts", href: "/admin/notifications", enabled: true },
  { name: "Privacy & Data", role: "Erasure, export and consent handling", href: "/admin/privacy", enabled: true },
];

export default async function PluginsPage() {
  await requirePerm("system", "view");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8")) as { dependencies: Record<string, string>; devDependencies: Record<string, string>; version: string; name: string };

  return (
    <>
      <PageHeader title="Plugins & Modules" description="Feature modules of the SUSAG Foundation manager and the installed runtime packages." crumbs={["System Administration", "Plugins & Modules"]} />

      <Alert tone="info" title="Mapping to WordPress">
        This platform runs on Next.js rather than PHP, so there is no plugin directory. The table below is the equivalent of the WordPress
        plugin list: each management module can be checked here, and installation/removal is a deployment task rather than a runtime toggle.
      </Alert>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Management modules">
          <Table head={["Module", "Responsibility", "State"]}>
            {MODULE_MAP.map((row) => (
              <tr key={row.name}>
                <Td><span className="block font-semibold">{row.name}</span><span className="block text-xs text-brand-500 dark:text-slate-500">{row.role}</span></Td>
                <Td><a href={row.href} className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">Open</a></Td>
                <Td><Badge tone="good">active</Badge></Td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="Runtime packages" description={`${pkg.name} v${pkg.version} — installed dependencies with pinned versions.`}>
          <Table head={["Package", "Version", "Type"]}>
            {Object.entries(pkg.dependencies).map(([name, version]) => (
              <tr key={name}><Td>{name}</Td><Td>{version}</Td><Td><Badge>dependency</Badge></Td></tr>
            ))}
            {Object.entries(pkg.devDependencies).map(([name, version]) => (
              <tr key={name}><Td>{name}</Td><Td>{version}</Td><Td><Badge tone="neutral">dev</Badge></Td></tr>
            ))}
          </Table>
        </Card>
      </div>
    </>
  );
}
