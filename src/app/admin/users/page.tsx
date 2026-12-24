import Link from "next/link";
import { asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminUsers, departments, roles } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import {
  createDepartmentAction,
  createUserAction,
  deleteUserAction,
  resetPasswordAction,
  revokeUserSessionsAction,
  setUserStatusAction,
  updateUserAction,
} from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Pagination, Table, Td, btnGhost, dt, inputClass, readAdminPage } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users" };

const PER_PAGE = 20;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ edit?: string; page?: string }> }) {
  const viewer = await requirePerm("users", "view");
  const params = await searchParams;
  const [allUsers, roleRows, departmentRows, sessions] = await Promise.all([
    db.select({ user: adminUsers, role: roles, department: departments }).from(adminUsers).innerJoin(roles, eq(roles.id, adminUsers.roleId)).leftJoin(departments, eq(departments.id, adminUsers.departmentId)).orderBy(asc(adminUsers.fullName)),
    db.select().from(roles).orderBy(asc(roles.name)),
    db.select().from(departments).orderBy(asc(departments.name)),
    db.select().from(adminSessions).where(isNull(adminSessions.revokedAt)).orderBy(desc(adminSessions.createdAt)).limit(30),
  ]);

  const pages = Math.max(1, Math.ceil(allUsers.length / PER_PAGE));
  const currentPage = Math.min(readAdminPage(params.page), pages);
  const users = allUsers.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const editing = allUsers.find((row) => row.user.id === Number(params.edit ?? 0));
  const manageUsers = can(viewer.permissions, "users", "manage_users");

  return (
    <>
      <PageHeader
        title="Users & Departments"
        description="Create administrator accounts, assign roles and departments, reset passwords and revoke sessions. Passwords are stored as salted scrypt hashes."
        crumbs={["Users & Permissions", "Users & Departments"]}
        actions={manageUsers ? <Link href="/api/admin/export?kind=users" className={btnGhost}>Export CSV</Link> : null}
      />

      {!manageUsers ? <Alert tone="info" title="Read-only view">Your role can list users but cannot change accounts. Actions are hidden and also blocked server-side.</Alert> : null}

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card title={`Administrator accounts (${allUsers.length})`} description="Every account, role, department and last sign-in.">
          <Table head={["Name", "Role", "Department", "Status", "Last login", "Actions"]} empty={users.length === 0}>
            {users.map((row) => (
              <tr key={row.user.id}>
                <Td>
                  <span className="block font-semibold">{row.user.fullName}</span>
                  <span className="block text-xs text-brand-500 dark:text-slate-500">{row.user.username} • {row.user.email}</span>
                </Td>
                <Td>{row.role.name}</Td>
                <Td>{row.department?.name ?? "—"}</Td>
                <Td><Badge tone={row.user.status === "active" ? "good" : "warn"}>{row.user.status}</Badge></Td>
                <Td>{dt(row.user.lastLoginAt)}</Td>
                <Td>
                  {manageUsers ? (
                    <div className="flex flex-wrap gap-1.5">
                      <Link href={`/admin/users?edit=${row.user.id}`} className={btnGhost}>Edit</Link>
                      <form action={setUserStatusAction}>
                        <input type="hidden" name="id" value={row.user.id} />
                        <input type="hidden" name="status" value={row.user.status === "active" ? "suspended" : "active"} />
                        <ConfirmButton danger={row.user.status === "active"} message={`${row.user.status === "active" ? "Suspend" : "Reactivate"} ${row.user.username}?`}>
                          {row.user.status === "active" ? "Suspend" : "Activate"}
                        </ConfirmButton>
                      </form>
                      <form action={revokeUserSessionsAction}>
                        <input type="hidden" name="id" value={row.user.id} />
                        <ConfirmButton message={`Revoke every session for ${row.user.username}?`}>Revoke sessions</ConfirmButton>
                      </form>
                      <form action={deleteUserAction}>
                        <input type="hidden" name="id" value={row.user.id} />
                        <ConfirmButton danger message={`Permanently delete ${row.user.username}? This cannot be undone.`}>Delete</ConfirmButton>
                      </form>
                    </div>
                  ) : (
                    <span className="text-xs text-brand-400">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={currentPage} pages={pages} basePath="/admin/users" total={allUsers.length} perPage={PER_PAGE} noun="account" nounPlural="accounts" extra={params.edit ? `&edit=${encodeURIComponent(params.edit)}` : ""} />
        </Card>

        <div className="space-y-5">
          {manageUsers && editing ? (
            <Card title={`Edit ${editing.user.username}`} description="Role, department and account status.">
              <ActionForm action={updateUserAction} submitLabel="Save changes">
                <input type="hidden" name="id" value={editing.user.id} />
                <Field label="Full name"><input name="fullName" defaultValue={editing.user.fullName} className={inputClass} /></Field>
                <Field label="Email"><input name="email" type="email" defaultValue={editing.user.email} className={inputClass} /></Field>
                <Field label="Role">
                  <select name="roleId" defaultValue={editing.user.roleId} className={inputClass}>
                    {roleRows.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                </Field>
                <Field label="Department">
                  <select name="departmentId" defaultValue={editing.user.departmentId ?? ""} className={inputClass}>
                    <option value="">Unassigned</option>
                    {departmentRows.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Job title"><input name="jobTitle" defaultValue={editing.user.jobTitle ?? ""} className={inputClass} /></Field>
                  <Field label="Phone"><input name="phone" defaultValue={editing.user.phone ?? ""} className={inputClass} /></Field>
                </div>
                <Field label="Status">
                  <select name="status" defaultValue={editing.user.status} className={inputClass}>
                    {["active", "suspended", "inactive"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="Account expiry (optional)"><input type="date" name="expiresAt" className={inputClass} /></Field>
              </ActionForm>
            </Card>
          ) : null}

          {manageUsers ? (
            <Card title="Create user" description="Password policy is enforced from the Security Center.">
              <ActionForm action={createUserAction} submitLabel="Create user">
                <Field label="Full name"><input name="fullName" required className={inputClass} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Username"><input name="username" required className={inputClass} /></Field>
                  <Field label="Email"><input name="email" type="email" required className={inputClass} /></Field>
                </div>
                <Field label="Temporary password" hint="Minimum 10 characters with upper case, number and symbol.">
                  <input name="password" type="password" required className={inputClass} />
                </Field>
                <Field label="Role">
                  <select name="roleId" required className={inputClass}>
                    {roleRows.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                </Field>
                <Field label="Department">
                  <select name="departmentId" className={inputClass}>
                    <option value="">Unassigned</option>
                    {departmentRows.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Job title"><input name="jobTitle" className={inputClass} /></Field>
                  <Field label="Phone"><input name="phone" className={inputClass} /></Field>
                </div>
                <label className="flex items-center gap-2 text-sm text-brand-700 dark:text-slate-300">
                  <input type="checkbox" name="mustChangePassword" defaultChecked /> Force password change at first sign-in
                </label>
              </ActionForm>
            </Card>
          ) : null}

          {manageUsers ? (
            <Card title="Reset password" description="Writes a new hash and forces a change at next sign-in.">
              <ActionForm action={resetPasswordAction} submitLabel="Reset password">
                <Field label="Account">
                  <select name="id" required className={inputClass}>
                    {users.map((row) => <option key={row.user.id} value={row.user.id}>{row.user.fullName} ({row.user.username})</option>)}
                  </select>
                </Field>
                <Field label="New password"><input name="password" type="password" required className={inputClass} /></Field>
              </ActionForm>
            </Card>
          ) : null}

          {manageUsers ? (
            <Card title="Departments" description="Used to scope content ownership and reporting.">
              <ul className="mb-3 space-y-1 text-sm text-brand-700 dark:text-slate-300">
                {departmentRows.map((d) => <li key={d.id} className="flex items-center justify-between border-b border-brand-50 pb-1 last:border-0 dark:border-slate-800"><span>{d.name}</span><span className="text-xs text-brand-400">{users.filter((u) => u.user.departmentId === d.id).length} user(s)</span></li>)}
              </ul>
              <form action={createDepartmentAction} className="flex gap-2">
                <input name="name" placeholder="New department" className={inputClass} />
                <SubmitButton>Add</SubmitButton>
              </form>
            </Card>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <Card title="Active sessions" description="Live administrator sessions with IP and agent.">
          <Table head={["User", "IP", "Signed in", "Expires", "State"]} empty={sessions.length === 0}>
            {sessions.map((row) => {
              const owner = users.find((u) => u.user.id === row.userId);
              return (
                <tr key={row.id}>
                  <Td>{owner?.user.username ?? `#${row.userId}`}</Td>
                  <Td>{row.ip ?? "—"}</Td>
                  <Td>{dt(row.createdAt)}</Td>
                  <Td>{dt(row.expiresAt)}</Td>
                  <Td><Badge tone={row.revokedAt ? "warn" : "good"}>{row.revokedAt ? "revoked" : "active"}</Badge></Td>
                </tr>
              );
            })}
          </Table>
        </Card>
      </div>
    </>
  );
}
