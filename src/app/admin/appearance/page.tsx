import { requirePerm } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { saveSettingsAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Alert, Card, Field, PageHeader, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Appearance" };

const COLOUR_FIELDS: [string, string][] = [
  ["primaryColor", "Primary colour"],
  ["secondaryColor", "Secondary colour"],
  ["accentColor", "Accent colour"],
  ["backgroundColor", "Background"],
  ["surfaceColor", "Surface"],
  ["textColor", "Text"],
  ["headingColor", "Headings"],
  ["borderColor", "Borders"],
];

export default async function AppearancePage() {
  await requirePerm("appearance", "view");
  const config = await getSettings();
  const appearance = config.appearance as unknown as Record<string, string>;
  const header = config.header as unknown as Record<string, string | boolean>;
  const footer = config.footer as unknown as Record<string, string | boolean>;
  const homepage = config.homepage as unknown as Record<string, boolean>;

  const homeSections: [string, string][] = [
    ["hero", "Hero banner (video)"],
    ["globalPresence", "Global presence"],
    ["ourWork", "Our work"],
    ["about", "About SAF"],
    ["visionMission", "Vision / mission / values"],
    ["impact", "Impact counters"],
    ["directorQuote", "Director quote"],
    ["videos", "Video playlist"],
    ["sdgs", "SDG grid"],
    ["partners", "Partner logos"],
    ["blogs", "Blogs & insights"],
    ["cta", "Call to action"],
  ];

  return (
    <>
      <PageHeader
        title="Theme & Layout"
        description="Design tokens, header and footer configuration and homepage section visibility. Colours are applied through CSS variables so the existing theme is untouched until you change a value."
        crumbs={["Appearance", "Theme & Layout"]}
      />

      <Alert tone="info" title="Live preview and safety">
        Values are written as a revision before they are applied. Every section can be switched off and restored later — colours reset
        to the current design when a group is reset.
      </Alert>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Global design tokens">
          <ActionForm action={saveSettingsAction} submitLabel="Save design tokens">
            <input type="hidden" name="group" value="appearance" />
            <div className="grid gap-3 sm:grid-cols-2">
              {COLOUR_FIELDS.map(([name, label]) => (
                <Field key={name} label={label}>
                  <span className="flex items-center gap-2">
                    <input type="color" name={`${name}_picker`} defaultValue={appearance[name] ?? "#000000"} className="h-9 w-12 rounded border border-brand-200" />
                    <input name={name} defaultValue={appearance[name] ?? ""} className={inputClass} />
                  </span>
                </Field>
              ))}
              <Field label="Heading font"><input name="headingFont" defaultValue={appearance.headingFont} className={inputClass} /></Field>
              <Field label="Body font"><input name="bodyFont" defaultValue={appearance.bodyFont} className={inputClass} /></Field>
              <Field label="Base font size"><input name="baseFontSize" defaultValue={appearance.baseFontSize} className={inputClass} /></Field>
              <Field label="Container width"><input name="containerWidth" defaultValue={appearance.containerWidth} className={inputClass} /></Field>
              <Field label="Section spacing"><input name="sectionSpacing" defaultValue={appearance.sectionSpacing} className={inputClass} /></Field>
              <Field label="Border radius"><input name="borderRadius" defaultValue={appearance.borderRadius} className={inputClass} /></Field>
            </div>
          </ActionForm>
        </Card>

        <div className="space-y-5">
          <Card title="Header">
            <ActionForm action={saveSettingsAction} submitLabel="Save header">
              <input type="hidden" name="group" value="header" />
              <input type="hidden" name="showTopBar_bool" value={String(header.showTopBar)} />
              <input type="hidden" name="showSocialIcons_bool" value={String(header.showSocialIcons)} />
              <input type="hidden" name="showSearch_bool" value={String(header.showSearch)} />
              <input type="hidden" name="stickyHeader_bool" value={String(header.stickyHeader)} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showTopBar_bool" defaultChecked={Boolean(header.showTopBar)} /> Show top bar</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showSocialIcons_bool" defaultChecked={Boolean(header.showSocialIcons)} /> Show social icons</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showSearch_bool" defaultChecked={Boolean(header.showSearch)} /> Show search</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="stickyHeader_bool" defaultChecked={Boolean(header.stickyHeader)} /> Sticky header</label>
              <Field label="Contact button label"><input name="contactLabel" defaultValue={String(header.contactLabel ?? "")} className={inputClass} /></Field>
              <Field label="Contact button link"><input name="contactHref" defaultValue={String(header.contactHref ?? "")} className={inputClass} /></Field>
            </ActionForm>
          </Card>

          <Card title="Footer">
            <ActionForm action={saveSettingsAction} submitLabel="Save footer">
              <input type="hidden" name="group" value="footer" />
              <input type="hidden" name="showNewsletter_bool" value={String(footer.showNewsletter)} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showNewsletter_bool" defaultChecked={Boolean(footer.showNewsletter)} /> Show newsletter block</label>
              <Field label="Donate label"><input name="donateLabel" defaultValue={String(footer.donateLabel ?? "")} className={inputClass} /></Field>
              <Field label="Donate link"><input name="donateHref" defaultValue={String(footer.donateHref ?? "")} className={inputClass} /></Field>
              <Field label="Footer background"><input name="background" defaultValue={String(footer.background ?? "")} className={inputClass} /></Field>
              <Field label="Copyright text"><input name="copyrightText" defaultValue={String(footer.copyrightText ?? "")} className={inputClass} /></Field>
            </ActionForm>
          </Card>
        </div>
      </div>

      <div className="mt-5">
        <Card title="Homepage sections" description="Hero visibility is applied live. Other toggles are stored here and applied with the next theme release, so the current layout is never broken silently.">
          <ActionForm action={saveSettingsAction} submitLabel="Save homepage sections" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="group" value="homepage" />
            {homeSections.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 rounded-lg border border-brand-100 px-3 py-2 text-sm dark:border-slate-800">
                <input type="checkbox" name={`${key}_bool`} defaultChecked={Boolean(homepage[key])} />
                {label}
              </label>
            ))}
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
