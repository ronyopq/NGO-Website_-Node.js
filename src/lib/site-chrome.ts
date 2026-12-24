import "server-only";
import { cache } from "react";
import { getSiteContent, type SiteContent } from "@/lib/site-content";
import { getPublicMenu, type PublicMenuItem } from "@/lib/admin/menus";
import { getSettings } from "@/lib/admin/settings";
import type { HeaderProps } from "@/components/site-header";
import type { FooterProps } from "@/components/site-footer";

/**
 * Assembles everything the public header and footer need, from the editable
 * content model, the menu tables and the navigation switches in Settings.
 */

export const getChrome = cache(async (): Promise<{
  content: SiteContent;
  header: HeaderProps;
  footer: FooterProps;
  showHeader: boolean;
  showFooter: boolean;
}> => {
  const content = await getSiteContent();
  let navigation: Record<string, unknown> = {};
  try {
    const config = await getSettings();
    navigation = config.navigation as unknown as Record<string, unknown>;
  } catch {
    navigation = {};
  }
  const flag = (key: string, fallback: boolean) => (navigation[key] === undefined ? fallback : Boolean(navigation[key]));

  let primary: PublicMenuItem[] = [];
  let mobile: PublicMenuItem[] = [];
  let footer: PublicMenuItem[] = [];
  try {
    [primary, mobile, footer] = await Promise.all([getPublicMenu("primary"), getPublicMenu("mobile"), getPublicMenu("footer")]);
  } catch (error) {
    console.error("getChrome menus failed", error);
  }

  const social = (content.social ?? []).filter((s) => s.enabled && s.href);

  const header: HeaderProps = {
    siteName: content.identity.siteName,
    logo: content.identity.logo,
    social: social.map((s) => ({ label: s.label, href: s.href })),
    menu: primary,
    mobileMenu: mobile,
    flags: {
      showTopBar: flag("enableTopBar", true) && content.header.showTopBar,
      showSearch: flag("enableSearch", true) && content.header.showSearch,
      showSocial: content.header.showSocial,
      showMenu: flag("enablePrimaryMenu", true),
      showMobileMenu: flag("enableMobileMenu", true),
      showContactButton: content.header.showContactButton,
      sticky: flag("stickyHeader", true),
      contactLabel: content.header.contactLabel || "Contact Us",
      contactHref: content.header.contactHref || "/contact-us",
      donateLabel: String(navigation.donateLabel ?? "Donate") || "Donate",
      donateHref: String(navigation.donateHref ?? "/donation") || "/donation",
      showDonateButton: flag("enableDonateButton", true),
      // On a wide screen the top bar — and the social icons in it — fold away
      // once the page is scrolled, keeping the sticky header slim.
      hideTopBarOnScroll: content.header.hideTopBarOnScroll !== false,
    },
  };

  const footerProps: FooterProps = {
    siteName: content.identity.siteName,
    logoFooter: content.identity.logoFooter || content.identity.logo,
    social: social.map((s) => ({ label: s.label, href: s.href })),
    columns: footer,
    content: {
      headline: content.footer.headline,
      donateLabel: String(navigation.donateLabel ?? content.footer.donateLabel) || "Donate",
      donateHref: String(navigation.donateHref ?? content.footer.donateHref) || "/donation",
      showDonate: flag("enableDonateButton", true) && Boolean(content.footer.enabled),
      showSocial: content.footer.showSocial,
      showMenus: flag("enableFooterMenus", true) && content.footer.showMenus,
      aboutText: content.footer.aboutText,
      showAbout: Boolean(content.footer.aboutText),
      copyrightText: content.footer.copyrightText,
      creditText: content.footer.creditText,
      showVersion: content.footer.showVersion !== false,
      showNewsletter: content.footer.showNewsletter,
      newsletterTitle: content.footer.newsletterTitle,
      // The compact footer is the default: a single slim band instead of tall
      // link columns. It can be switched back under Site content → Footer.
      compact: content.footer.compact !== false,
    },
  };

  return {
    content,
    header,
    footer: footerProps,
    showHeader: flag("enableHeader", true),
    showFooter: flag("enableFooter", true) && content.footer.enabled,
  };
});
