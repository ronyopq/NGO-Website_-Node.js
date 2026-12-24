import Link from "next/link";
import { Card, PageHeader } from "@/components/admin/kit";
import { ActionForm } from "@/components/admin/action-form";
import { MenuEditor } from "@/components/admin/menus/menu-editor";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { MENU_LOCATIONS, allMenuItems, listMenuItems, menuCounts, menuSources } from "@/lib/admin/menus";
import { getSettings } from "@/lib/admin/settings";
import { saveNavigationOptionsAction, seedMenuAction } from "@/app/admin/site-actions";

export const metadata = { title: "Menus" };
export const dynamic = "force-dynamic";

/**
 * WordPress "Appearance → Menus".
 *
 * Add, rename, nest, reorder, switch on or off and delete menu items for the
 * header, the footer and the mobile drawer, plus the global switches that turn
 * whole parts of the navigation off.
 */
export default async function MenusPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePerm("menus", "view");
  const params = await searchParams;
  const rawLocation = Array.isArray(params.location) ? params.location[0] : params.location;
  const location = MENU_LOCATIONS.some((l) => l.key === rawLocation) ? String(rawLocation) : "primary";

  const [items, counts, sources, config, all] = await Promise.all([
    listMenuItems(location),
    menuCounts(),
    menuSources(),
    getSettings(),
    allMenuItems(),
  ]);

  const navigation = config.navigation as unknown as Record<string, unknown>;
  const current = MENU_LOCATIONS.find((l) => l.key === location) ?? MENU_LOCATIONS[0];
  const canEdit = can(user.permissions, "menus", "edit");
  const canCreate = can(user.permissions, "menus", "create");
  const canDelete = can(user.permissions, "menus", "delete");
  const canConfigure = can(user.permissions, "menus", "configure");

  const parentOptions = all.filter((item) => item.location === location && !item.parentId).map((item) => ({ id: item.id, label: item.label }));

  return (
    <>
      <PageHeader
        title="Menus"
        crumbs={["Appearance", "Menus"]}
        description="Everything in the header, the footer and the mobile drawer. Switch a whole menu off, or hide single links without deleting them."
        actions={
          <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
            View site
          </a>
        }
      />

      <ul className="subsubsub">
        {MENU_LOCATIONS.map((loc) => (
          <li key={loc.key}>
            <Link href={`/admin/menus?location=${loc.key}`} className={loc.key === location ? "current" : undefined}>
              {loc.label} <span className="count">({counts[loc.key] ?? 0})</span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="description">{current.description}</p>

      {items.length === 0 ? (
        <Card title="This menu is empty" description="Until you add something here, the website keeps showing the navigation it shipped with — nothing is broken and nothing has changed.">
          {canCreate ? (
            <ActionForm action={seedMenuAction} submitLabel="Import the current website navigation" submitClass="button button-primary">
              <input type="hidden" name="location" value={location} />
            </ActionForm>
          ) : (
            <p className="description">Ask an administrator for permission to create menu items.</p>
          )}
        </Card>
      ) : null}

      <MenuEditor
        location={location}
        items={items.map((item) => ({
          id: item.id,
          label: item.label,
          href: item.href,
          parentId: item.parentId,
          sortOrder: item.sortOrder,
          target: item.target,
          enabled: item.enabled,
          highlight: item.highlight,
          description: item.description ?? "",
          image: item.image ?? "",
        }))}
        sources={sources}
        parentOptions={parentOptions}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      {canConfigure ? (
        <Card
          title="Navigation on / off"
          description="Turn whole parts of the site's navigation on or off without deleting anything. Changes apply immediately."
        >
          <ActionForm action={saveNavigationOptionsAction} submitLabel="Save navigation options" submitClass="button button-primary">
            <div className="form-table-grid">
              {(
                [
                  ["enableHeader", "Show the site header"],
                  ["enableTopBar", "Show the top bar (search + social icons)"],
                  ["enablePrimaryMenu", "Show the main navigation menu"],
                  ["enableSearch", "Show the search box"],
                  ["enableDonateButton", "Show the Donate button"],
                  ["stickyHeader", "Keep the header fixed while scrolling"],
                  ["enableFooter", "Show the footer"],
                  ["enableFooterMenus", "Show the footer link columns"],
                  ["enableMobileMenu", "Show the mobile drawer menu"],
                  ["enableCtaBand", "Show the call-to-action band"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="wp-check">
                  <input type="checkbox" name={key} defaultChecked={navigation[key] !== false} /> {label}
                </label>
              ))}
              <label className="wp-check">
                <input type="checkbox" name="enableBreadcrumbs" defaultChecked={navigation.enableBreadcrumbs !== false} /> Show page breadcrumbs
              </label>
              <label className="wp-field">
                <span className="wp-field-label">Donate button label</span>
                <input className="regular-text" name="donateLabel" defaultValue={String(navigation.donateLabel ?? "Donate")} />
              </label>
              <label className="wp-field">
                <span className="wp-field-label">Donate button link</span>
                <input className="regular-text" name="donateHref" defaultValue={String(navigation.donateHref ?? "/donation")} />
              </label>
            </div>
          </ActionForm>
        </Card>
      ) : null}
    </>
  );
}
