/**
 * Declarative description of everything on the public website that can be
 * edited from admin → Site Content.
 *
 * The editor renders itself from this schema, so adding a new editable field
 * anywhere on the site is a one-line change here rather than new UI.
 */

export type FieldType = "text" | "textarea" | "toggle" | "image" | "url" | "number" | "color" | "select" | "lines";

export type FieldSpec = {
  key: string;
  label: string;
  type: FieldType;
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  rows?: number;
};

export type RepeaterSpec = {
  key: string;
  label: string;
  itemLabel: string;
  fields: FieldSpec[];
  newItem: Record<string, unknown>;
};

export type SectionSpec = {
  key: string;
  label: string;
  description: string;
  /** Dot path inside SiteContent, e.g. "home.hero". */
  path: string;
  fields: FieldSpec[];
  repeater?: RepeaterSpec;
  /** Top-level list (e.g. social) rather than an object. */
  listPath?: string;
};

export const CONTENT_SECTIONS: SectionSpec[] = [
  {
    key: "identity",
    label: "Site identity",
    description: "The name, logos, contact details and default images used across every page.",
    path: "identity",
    fields: [
      { key: "siteName", label: "Site name", type: "text" },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "description", label: "Site description", type: "textarea", rows: 3, hint: "Used for SEO and social sharing." },
      { key: "logo", label: "Header logo", type: "image" },
      { key: "logoFooter", label: "Footer logo", type: "image", hint: "A light version that sits on the dark footer." },
      { key: "favicon", label: "Favicon", type: "image", hint: "The small icon in the browser tab." },
      { key: "ogImage", label: "Default share image", type: "image", hint: "Shown when a page is shared on social media." },
      { key: "defaultBanner", label: "Default page banner", type: "image", hint: "Used at the top of interior pages." },
      { key: "heroVideo", label: "Hero background video", type: "url", hint: "An .mp4 URL used by the homepage hero." },
      { key: "email", label: "Contact email", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "address", label: "Address", type: "text" },
      { key: "officeHours", label: "Office hours", type: "text" },
      { key: "websiteUrl", label: "Official website URL", type: "url" },
      { key: "copyright", label: "Copyright line", type: "text" },
    ],
  },
  {
    key: "header",
    label: "Header",
    description: "What appears in the bar across the top of every page. Menu links themselves live under Appearance → Menus.",
    path: "header",
    fields: [
      { key: "showTopBar", label: "Show the top bar", type: "toggle" },
      { key: "showSearch", label: "Show the search box", type: "toggle" },
      { key: "showSocial", label: "Show social icons", type: "toggle" },
      { key: "showContactButton", label: "Show the contact button", type: "toggle" },
      { key: "contactLabel", label: "Contact button label", type: "text" },
      { key: "contactHref", label: "Contact button link", type: "text" },
    ],
  },
  {
    key: "social",
    label: "Social media",
    description: "The social icons in the header and footer. Switch any of them off without deleting them.",
    path: "social",
    listPath: "social",
    fields: [],
    repeater: {
      key: "items",
      label: "Social profiles",
      itemLabel: "profile",
      fields: [
        { key: "label", label: "Network", type: "select", options: [
          { value: "Facebook", label: "Facebook" },
          { value: "LinkedIn", label: "LinkedIn" },
          { value: "X", label: "X / Twitter" },
          { value: "YouTube", label: "YouTube" },
          { value: "Instagram", label: "Instagram" },
          { value: "WhatsApp", label: "WhatsApp" },
        ] },
        { key: "href", label: "Profile URL", type: "url" },
        { key: "enabled", label: "Show this icon", type: "toggle" },
      ],
      newItem: { label: "Facebook", href: "", enabled: true },
    },
  },
  {
    key: "footer",
    label: "Footer",
    description: "The dark block at the bottom of every page.",
    path: "footer",
    fields: [
      { key: "enabled", label: "Show the footer", type: "toggle" },
      { key: "headline", label: "Headline above the donate button", type: "text" },
      { key: "donateLabel", label: "Donate button label", type: "text" },
      { key: "donateHref", label: "Donate button link", type: "text" },
      { key: "aboutText", label: "Short about text", type: "textarea", rows: 3, hint: "Leave empty to hide this column." },
      { key: "showSocial", label: "Show social icons", type: "toggle" },
      { key: "showMenus", label: "Show the link columns", type: "toggle", hint: "The links themselves live under Appearance → Menus → Footer menu." },
      { key: "showNewsletter", label: "Show the newsletter sign-up", type: "toggle" },
      { key: "newsletterTitle", label: "Newsletter title", type: "text" },
      { key: "copyrightText", label: "Copyright text", type: "text" },
      { key: "showVersion", label: "Show the version number", type: "toggle", hint: "Adds a small “v2.1.0” next to the copyright line in the footer." },
      { key: "creditText", label: "Extra credit line", type: "text" },
    ],
  },
  {
    key: "hero",
    label: "Homepage — Hero",
    description: "The full-screen opening section of the homepage.",
    path: "home.hero",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Headline", type: "textarea", rows: 2 },
      { key: "subtitle", label: "Subtitle", type: "textarea", rows: 2 },
      { key: "videoUrl", label: "Background video (.mp4)", type: "url", hint: "Leave empty to use the image below instead." },
      { key: "imageUrl", label: "Background image", type: "image", hint: "Used when no video is set." },
      { key: "donateLabel", label: "Donate button label", type: "text", hint: "Leave empty to hide the button." },
      { key: "donateHref", label: "Donate button link", type: "text" },
    ],
  },
  {
    key: "presence",
    label: "Homepage — Our Global Presence",
    description: "The world map section and the country list beside it.",
    path: "home.presence",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
      { key: "mapImage", label: "World map image", type: "image", hint: "An SVG or PNG." },
      { key: "currentLabel", label: "Legend — current countries", type: "text" },
      { key: "previousLabel", label: "Legend — previously covered", type: "text" },
    ],
    repeater: {
      key: "countries",
      label: "Countries",
      itemLabel: "country",
      fields: [
        { key: "name", label: "Country name", type: "text" },
        { key: "flag", label: "Flag image", type: "image" },
        { key: "href", label: "Link", type: "text" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { name: "", flag: "", href: "/global-presence", enabled: true },
    },
  },
  {
    key: "work",
    label: "Homepage — Our work",
    description: "The dark green section with the six picture cards.",
    path: "home.work",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
      { key: "backgroundImage", label: "Background image", type: "image" },
      { key: "learnMoreLabel", label: "“Learn more” label", type: "text" },
    ],
    repeater: {
      key: "cards",
      label: "Work cards",
      itemLabel: "card",
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "textarea", rows: 3 },
        { key: "image", label: "Image", type: "image" },
        { key: "href", label: "Link", type: "text" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { title: "", text: "", image: "", href: "/thematic-areas", enabled: true },
    },
  },
  {
    key: "about",
    label: "Homepage — About SAF",
    description: "The introduction paragraph and its button.",
    path: "home.about",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
      { key: "text", label: "Paragraph", type: "textarea", rows: 8 },
      { key: "buttonLabel", label: "Button label", type: "text" },
      { key: "buttonHref", label: "Button link", type: "text" },
    ],
  },
  {
    key: "vision",
    label: "Homepage — Vision, Mission, Values",
    description: "The three cards beside the picture.",
    path: "home.vision",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "image", label: "Picture", type: "image" },
    ],
    repeater: {
      key: "cards",
      label: "Cards",
      itemLabel: "card",
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "textarea", rows: 3 },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { title: "", text: "", enabled: true },
    },
  },
  {
    key: "impact",
    label: "Homepage — Our Impact",
    description: "The animated numbers.",
    path: "home.impact",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
    ],
    repeater: {
      key: "counters",
      label: "Counters",
      itemLabel: "counter",
      fields: [
        { key: "number", label: "Number", type: "number" },
        { key: "suffix", label: "Suffix (M, %, +)", type: "text" },
        { key: "details", label: "Caption", type: "text" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { number: 0, suffix: "%", details: "", enabled: true },
    },
  },
  {
    key: "director",
    label: "Homepage — Director's note",
    description: "The quotation, name and photograph.",
    path: "home.director",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "name", label: "Name", type: "text" },
      { key: "role", label: "Role / designation", type: "textarea", rows: 2 },
      { key: "quote", label: "Quotation", type: "textarea", rows: 8 },
      { key: "image", label: "Photograph", type: "image" },
    ],
  },
  {
    key: "videos",
    label: "Homepage — Videos",
    description: "The video gallery section.",
    path: "home.videos",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
    ],
    repeater: {
      key: "items",
      label: "Videos",
      itemLabel: "video",
      fields: [
        { key: "youtube", label: "YouTube video ID", type: "text", hint: "The part after watch?v= — e.g. dQw4w9WgXcQ" },
        { key: "thumb", label: "Thumbnail image", type: "image" },
        { key: "title", label: "Title", type: "text" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { youtube: "", thumb: "", title: "", enabled: true },
    },
  },
  {
    key: "sdgs",
    label: "Homepage — SDGs",
    description: "The United Nations Sustainable Development Goals cards.",
    path: "home.sdgs",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
    ],
    repeater: {
      key: "items",
      label: "Goals",
      itemLabel: "goal",
      fields: [
        { key: "number", label: "Goal number", type: "text" },
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "textarea", rows: 3 },
        { key: "icon", label: "Icon image", type: "image" },
        { key: "image", label: "Background image", type: "image" },
        { key: "color", label: "Colour", type: "color" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { number: "1", title: "", text: "", icon: "", image: "", color: "#39B295", enabled: true },
    },
  },
  {
    key: "partners",
    label: "Homepage — Partners",
    description: "The logo wall and its button.",
    path: "home.partners",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
      { key: "buttonLabel", label: "Button label", type: "text" },
      { key: "buttonHref", label: "Button link", type: "text" },
    ],
    repeater: {
      key: "items",
      label: "Partner logos",
      itemLabel: "partner",
      fields: [
        { key: "name", label: "Partner name (alt text)", type: "text" },
        { key: "image", label: "Logo", type: "image" },
        { key: "href", label: "Link", type: "text" },
        { key: "enabled", label: "Show", type: "toggle" },
      ],
      newItem: { name: "", image: "", href: "/donors-and-partners", enabled: true },
    },
  },
  {
    key: "blogs",
    label: "Homepage — Blogs & Insights",
    description: "The latest articles slider.",
    path: "home.blogs",
    fields: [
      { key: "enabled", label: "Show this section", type: "toggle" },
      { key: "title", label: "Section title", type: "text" },
      { key: "buttonLabel", label: "“View all” label", type: "text" },
      { key: "buttonHref", label: "“View all” link", type: "text" },
      { key: "emptyText", label: "Message when there are no posts", type: "textarea", rows: 2 },
    ],
  },
  {
    key: "cta",
    label: "Call to action band",
    description: "The green band that closes most pages.",
    path: "home.cta",
    fields: [
      { key: "enabled", label: "Show the band", type: "toggle" },
      { key: "title", label: "Text", type: "textarea", rows: 2 },
      { key: "label", label: "Button label", type: "text" },
      { key: "href", label: "Button link", type: "text" },
      { key: "image", label: "Background image", type: "image" },
    ],
  },
  {
    key: "pages",
    label: "Page banners",
    description: "Override the title, image or intro line at the top of an individual page. Leave a page out to keep its default.",
    path: "pages",
    listPath: "pages",
    fields: [],
    repeater: {
      key: "items",
      label: "Pages",
      itemLabel: "page",
      fields: [
        { key: "path", label: "Page path", type: "text", placeholder: "/faq", hint: "The URL of the page, starting with a slash." },
        { key: "title", label: "Banner title", type: "text" },
        { key: "image", label: "Banner image", type: "image" },
        { key: "intro", label: "Intro line", type: "textarea", rows: 2 },
      ],
      newItem: { path: "/faq", title: "", image: "", intro: "" },
    },
  },
  {
    key: "seo",
    label: "Search engines",
    description: "Default title, description and sharing image for the whole website.",
    path: "seo",
    fields: [
      { key: "defaultTitle", label: "Default page title", type: "text" },
      { key: "titleTemplate", label: "Title template", type: "text", hint: "Use %s where the page title goes, e.g. “%s - Sustainable Agriculture Foundation”." },
      { key: "description", label: "Meta description", type: "textarea", rows: 3 },
      { key: "keywords", label: "Keywords (comma separated)", type: "text" },
      { key: "ogImage", label: "Share image", type: "image" },
      { key: "twitterHandle", label: "X / Twitter handle", type: "text", placeholder: "@susagfoundation" },
      { key: "allowIndexing", label: "Allow search engines to index the site", type: "toggle", hint: "Turn off to ask search engines to stay away while the site is being rebuilt." },
    ],
  },
];

/* ------------------------------------------------------------------ design */

export type DesignGroup = { label: string; description: string; fields: FieldSpec[] };

export const DESIGN_GROUPS: DesignGroup[] = [
  {
    label: "Brand colours",
    description: "The colours the whole website is built from.",
    fields: [
      { key: "primaryColor", label: "Primary (red)", type: "color", hint: "Buttons, links and highlights." },
      { key: "secondaryColor", label: "Secondary (green)", type: "color", hint: "The contact button and the call-to-action band." },
      { key: "accentColor", label: "Accent", type: "color", hint: "Social icons and small highlights." },
      { key: "linkColor", label: "Link colour", type: "color" },
      { key: "buttonTextColor", label: "Button text", type: "color" },
    ],
  },
  {
    label: "Page colours",
    description: "Backgrounds and text.",
    fields: [
      { key: "backgroundColor", label: "Page background", type: "color" },
      { key: "surfaceColor", label: "Soft panel background", type: "color" },
      { key: "textColor", label: "Body text", type: "color" },
      { key: "headingColor", label: "Headings", type: "color" },
      { key: "mutedColor", label: "Muted text", type: "color" },
      { key: "borderColor", label: "Borders", type: "color" },
    ],
  },
  {
    label: "Header & footer",
    description: "The bars that frame every page.",
    fields: [
      { key: "headerBackground", label: "Header background", type: "color" },
      { key: "headerTextColor", label: "Header text", type: "color" },
      { key: "topBarBackground", label: "Top bar background", type: "color" },
      { key: "topBarTextColor", label: "Top bar text", type: "color" },
      { key: "footerBackground", label: "Footer background", type: "color" },
      { key: "footerTextColor", label: "Footer text", type: "color" },
      { key: "logoHeight", label: "Logo height", type: "text", placeholder: "52px" },
      { key: "headerHeight", label: "Header height", type: "text", placeholder: "80px" },
    ],
  },
  {
    label: "Typography",
    description: "Fonts and text sizing. Use a font the browser already has, such as Poppins, Georgia or system-ui.",
    fields: [
      { key: "headingFont", label: "Heading font", type: "text" },
      { key: "bodyFont", label: "Body font", type: "text" },
      { key: "baseFontSize", label: "Base font size", type: "text", placeholder: "16px" },
      { key: "headingWeight", label: "Heading weight", type: "select", options: [
        { value: "500", label: "Medium (500)" },
        { value: "600", label: "Semibold (600)" },
        { value: "700", label: "Bold (700)" },
        { value: "800", label: "Extra bold (800)" },
      ] },
      { key: "headingLetterSpacing", label: "Heading letter spacing", type: "text", placeholder: "-0.01em" },
      { key: "lineHeight", label: "Line height", type: "text", placeholder: "1.7" },
    ],
  },
  {
    label: "Layout & shape",
    description: "How wide and how round things are.",
    fields: [
      { key: "containerWidth", label: "Maximum content width", type: "text", placeholder: "1440px" },
      { key: "sectionSpacing", label: "Space between sections", type: "text", placeholder: "100px" },
      { key: "borderRadius", label: "Corner radius (cards)", type: "text", placeholder: "8px" },
      { key: "buttonRadius", label: "Corner radius (buttons)", type: "text", placeholder: "9999px", hint: "Use 9999px for pill buttons, 8px for rounded, 0 for square." },
      { key: "cardShadow", label: "Card shadow", type: "select", options: [
        { value: "none", label: "None" },
        { value: "soft", label: "Soft" },
        { value: "medium", label: "Medium" },
        { value: "strong", label: "Strong" },
      ] },
    ],
  },
  {
    label: "Custom code",
    description: "For developers. Custom CSS is loaded last, so it wins over everything above.",
    fields: [
      { key: "customCss", label: "Custom CSS", type: "textarea", rows: 10, hint: "Injected into every public page inside a <style> tag." },
      { key: "customHeadHtml", label: "Custom head HTML", type: "textarea", rows: 4, hint: "Analytics or verification snippets added to the public pages." },
    ],
  },
];
