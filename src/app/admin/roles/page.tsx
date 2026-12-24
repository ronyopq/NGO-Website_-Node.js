import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, roles } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { ACTIONS, ACTION_LABELS, MODULES, can, prettyPermissions, type ModuleKey, type PermissionMap } from "@/lib/admin/rbac";
import { createRoleAction, deleteRoleAction, updateRolePermissionsAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Table, Td, btnGhost, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Roles & Permissions" };

export default async function RolesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const viewer = await requirePerm("users", "view");
  const params = await searchParams;
  const [roleRows, userRows] = await Promise.all([
    db.select().from(roles).orderBy(asc(roles.id)),
    db.select({ roleId: adminUsers.roleId }).from(adminUsers),
  ]);
  const isSuper = viewer.roleSlug === "super-administrator";
  const canManage = can(viewer.permissions, "users", "manage_users") && isSuper;
  const editing = roleRows.find((role) => role.id === Number(params.edit ?? 0)) ?? roleRows[0];
  const grants = (editing?.permissions ?? {}) as PermissionMap;

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="Granular, module-level permission control. Checks are enforced server-side on every page and server action — hiding buttons is never the security mechanism."
        crumbs={["Users & Permissions", "Roles & Permissions"]}
        actions={<Link href="/admin/users" className={btnGhost}>Users &amp; departments</Link>}
      />

      {!isSuper ? <Alert tone="info" title="Super Administrator required">Only a Super Administrator can edit roles and permissions. You can inspect them here.</Alert> : null}

      <div className="grid gap-5 xl:grid-cols-[1fr_1.5fr]">
        <Card title={`Roles (${roleRows.length})`} description="System roles are pre-installed; custom roles can be duplicated and edited.">
          <Table head={["Role", "Scope", "Users", "Actions"]} empty={roleRows.length === 0}>
            {roleRows.map((role) => (
              <tr key={role.id}>
                <Td>
                  <span className="block font-semibold">{role.name}</span>
                  <span className="block text-xs text-brand-500 dark:text-slate-500">{role.description}</span>
                </Td>
                <Td>{prettyPermissions(role.permissions as PermissionMap)}</Td>
                <Td>{userRows.filter((u) => u.roleId === role.id).length}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    <Link href={`/admin/roles?edit=${role.id}`} className={btnGhost}>Open</Link>
                    {!role.system && canManage ? (
                      <form action={deleteRoleAction}>
                        <input type="hidden" name="id" value={role.id} />
                        <ConfirmButton danger message={`Delete role ${role.name}?`}>Delete</ConfirmButton>
                      </form>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>

          {canManage ? (
            <ActionForm action={createRoleAction} submitLabel="Create role" className="mt-5 grid gap-3 border-t border-brand-100 pt-4 dark:border-slate-800">
              <Field label="New role name"><input name="name" required className={inputClass} placeholder="e.g. Grants Officer" /></Field>
              <Field label="Description"><input name="description" className={inputClass} /></Field>
              <Field label="Clone permissions from">
                <select name="duplicateFrom" className={inputClass} defaultValue="">
                  <option value="">Start empty</option>
                  {roleRows.map((role) => <option key={role.slug} value={role.slug}>{role.name}</option>)}
                </select>
              </Field>
            </ActionForm>
          ) : null}
        </Card>

        {editing ? (
          <Card
            title={`Permission matrix — ${editing.name}`}
            description={editing.slug === "super-administrator" ? "The Super Administrator role always retains full access." : "Tick the module/action pairs this role may perform."}
          >
            {editing.slug === "super-administrator" ? (
              <Alert tone="good" title="Full access by design">This role bypasses every permission check so recovery is always possible.</Alert>
            ) : (
              <ActionForm action={updateRolePermissionsAction} submitLabel="Save permissions" className="grid gap-4">
                <input type="hidden" name="id" value={editing.id} />
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead>
                      <tr className="border-b border-brand-100 dark:border-slate-800">
                        <th className="px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-brand-500 dark:text-slate-400">Module</th>
                        {ACTIONS.map((action) => (
                          <th key={action} className="px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-brand-500 dark:text-slate-400">{ACTION_LABELS[action]}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-50 dark:divide-slate-800">
                      {(Object.keys(MODULES) as ModuleKey[]).map((module) => (
                        <tr key={module}>
                          <td className="px-2 py-2 font-semibold text-brand-800 dark:text-slate-200">{MODULES[module]}</td>
                          {ACTIONS.map((action) => {
                            const granted = Array.isArray(grants[module]) && (grants[module].includes(action) || grants[module].includes("*"));
                            return (
                              <td key={action} className="px-1 py-2 text-center">
                                <input type="checkbox" name="grant" value={`${module}::${action}`} defaultChecked={granted} className="h-4 w-4 accent-brand-700" />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Role name"><input name="name" defaultValue={editing.name} className={inputClass} /></Field>
                  <Field label="Description"><input name="description" defaultValue={editing.description ?? ""} className={inputClass} /></Field>
                </div>
                {canManage ? null : <Alert tone="info" title="Read-only">Sign in as a Super Administrator to change this matrix.</Alert>}
              </ActionForm>
            )}
          </Card>
        ) : null}
      </div>
    </>
  );
}
