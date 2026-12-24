/**
 * The pages behind the rest of the main menu.
 *
 * Everything here is the copy that ships with the site — taken from the
 * reference website. Whatever an administrator saves in the admin wins over
 * these defaults, so nothing on the public site changes until it is edited.
 */

const MEDIA = "https://dashboard.susagfoundation.org/wp-content/uploads";

export type CountrySlug = "switzerland" | "bangladesh" | "kenya";

export type CountryOffice = {
  slug: CountrySlug;
  name: string;
  shortName: string;
  /** What this office does, used on the Global Presence page. */
  role: string;
  headline: string;
  intro: string[];
  highlights: { title: string; text: string }[];
  banner: string;
  image: string;
  /** The office address used on the contact page. */
  address: string;
  phone: string;
  email: string;
  hours: string;
  mapQuery: string;
};

export const COUNTRIES: CountryOffice[] = [
  {
    slug: "switzerland",
    name: "Switzerland",
    shortName: "Switzerland (HQ)",
    role: "Global Coordination",
    headline: "Sustainable Agriculture Foundations International Association (SAFIA) builds on an over 40-year history of advancing smallholder agriculture.",
    intro: [
      "SAFIA emerged as a transformative platform to sustain and expand SFSA’s legacy. Now, as an independent entity, SAFIA enables and supports country-driven programs to deliver impact at scale, while maintaining global collaboration, ensuring continuity in supporting smallholder farmers and local agri-food systems.",
      "SAFIA operates as a commonly branded federated network across Asia and Africa. While each member organization retains its identity, they benefit from shared services, methodologies, and a global knowledge network. SAFIA supports its members through regional hubs, knowledge center and shared services. SAFIA member organizations build on SFSA’s legacy by - commercializing research and innovations, empowering agri-entrepreneurs, promoting climate-resilient practices and bundling services.",
    ],
    highlights: [
      { title: "Commercialization of R&D", text: "Connecting research with smallholder-linked markets through deep local engagement." },
      { title: "First-Mile & Last-Mile Solutions", text: "Ensuring farmers' access to nutritious food markets, finance, technology, and agronomic and business advisory services." },
      { title: "Public-Private-Philanthropic Partnerships", text: "Mobilizing collaboration for climate adaptation and resilience." },
      { title: "Catalytic Scaling", text: "Enabling sustainable solutions through proven methods, market-driven initiatives and entrepreneurship support." },
    ],
    banner: `${MEDIA}/2025/03/beautiful-view-lake-surrounded-by-mountains-longrin-lake-dam-switzerland-swissalps-scaled-e1742441985684.jpg`,
    image: `${MEDIA}/2025/03/huts-mountainside-scaled-e1743064018606.jpg`,
    address: "Basel, Switzerland",
    phone: "+41 61 323 23 23",
    email: "info@susagfoundation.org",
    hours: "Monday – Friday, 09:00 – 17:00 CET",
    mapQuery: "Basel, Switzerland",
  },
  {
    slug: "bangladesh",
    name: "Bangladesh",
    shortName: "Bangladesh",
    role: "Country Implementation",
    headline: "SAF Bangladesh strengthens the livelihoods of smallholder farmers across the country.",
    intro: [
      "SAF Bangladesh implements programs that strengthen the livelihoods of smallholder farmers through climate-smart agriculture, agricultural insurance, water-efficient technologies, nutrition initiatives, market access, and agribusiness development. Its work focuses on improving productivity, resilience, and income opportunities for farming communities across Bangladesh.",
      "Our teams work alongside farmers, government and private partners in the Barind tract, the coastal belt and the northern districts, turning proven innovations into services that reach the last mile.",
    ],
    highlights: [
      { title: "Farmers’ Hubs", text: "One-stop centres that bundle seeds, advice, insurance and market access for smallholders." },
      { title: "Weather index insurance", text: "Protecting farmers against crop loss, with payouts reaching people who were never insured before." },
      { title: "Alternate wetting and drying", text: "Water-efficient irrigation that cuts methane emissions and lowers the cost of growing rice." },
      { title: "Nutrition and food safety", text: "Helping farming families grow, buy and eat more diverse, safer food." },
    ],
    banner: `${MEDIA}/2025/02/bangladesh-banner-scaled.jpg`,
    image: `${MEDIA}/2026/01/High-Valued-Strawberry-Cultivation.jpg`,
    address: "Dhaka, Bangladesh",
    phone: "+880 2 5504 2222",
    email: "info.bd@susagfoundation.org",
    hours: "Sunday – Thursday, 09:00 – 17:00",
    mapQuery: "Dhaka, Bangladesh",
  },
  {
    slug: "kenya",
    name: "Kenya",
    shortName: "Kenya",
    role: "Regional Hub for Africa",
    headline: "SAF Africa leads agricultural development initiatives across Africa from its hub in Kenya.",
    intro: [
      "SAF Africa, headquartered in Kenya, leads agricultural development initiatives across Africa. The organization focuses on climate adaptation, seed systems, agricultural entrepreneurship, inclusive finance, and market development. Through partnerships and innovation, SAF Africa supports smallholder farmers, women, and youth to build more resilient and sustainable food systems.",
      "From Nairobi our teams work across Eastern and Southern Africa, linking smallholders to seed systems, markets and finance, and helping young agri-entrepreneurs grow their businesses.",
    ],
    highlights: [
      { title: "Seed systems", text: "Better varieties, certified seed and stronger local seed businesses." },
      { title: "Agri-entrepreneurship", text: "Supporting the young men and women who supply services and inputs to farmers." },
      { title: "Inclusive finance", text: "Insurance, savings and credit designed around the realities of smallholder farming." },
      { title: "Market development", text: "Connecting farmers to buyers, from local markets to regional value chains." },
    ],
    banner: `${MEDIA}/2025/02/bangladesh-banner-scaled.jpg`,
    image: `${MEDIA}/2026/04/WhatsApp-Image-2026-04-22-at-09.39.30.jpeg`,
    address: "Nairobi, Kenya",
    phone: "+254 20 428 8000",
    email: "info.africa@susagfoundation.org",
    hours: "Monday – Friday, 08:30 – 17:00 EAT",
    mapQuery: "Nairobi, Kenya",
  },
];

export function getCountry(slug: string): CountryOffice | undefined {
  return COUNTRIES.find((country) => country.slug === slug);
}

/* ------------------------------------------------------------------ *
 * Leadership of each country office
 * ------------------------------------------------------------------ */

export type CountryPerson = { name: string; role: string; image: string; group: string };

export const COUNTRY_LEADERSHIP: Record<CountrySlug, { title: string; groups: { heading: string; people: CountryPerson[] }[] }> = {
  switzerland: {
    title: "Switzerland – Our Leadership",
    groups: [
      {
        heading: "Leadership",
        people: [
          { name: "Simon Winter", role: "Executive Director – Sustainable Agriculture Foundations International Association", image: `${MEDIA}/2025/03/simon-winter.jpg`, group: "Leadership" },
          { name: "Yuan Zhou", role: "Head of Policy Research & Advocacy", image: `${MEDIA}/2025/03/Yuan-Zhou-e1743069115109.png`, group: "Leadership" },
          { name: "Robert Berlin", role: "Former Head of Agri-services and Country Programs", image: `${MEDIA}/2025/03/robert-berlin.jpg`, group: "Leadership" },
        ],
      },
    ],
  },
  bangladesh: {
    title: "Bangladesh – Our Leadership",
    groups: [
      {
        heading: "Leadership Team",
        people: [
          { name: "Md. Farhad Zamil", role: "Executive Director - SAF Bangladesh", image: `${MEDIA}/2025/03/Md-farhad-Zamil-e1743068791373.png`, group: "Leadership Team" },
          { name: "Krishno Gopal Sen", role: "Director - Finance & Admin", image: `${MEDIA}/2025/02/WhatsApp-Image-2026-02-24-at-14.09.46-Resized.jpg`, group: "Leadership Team" },
          { name: "Md. Abdur Rouf", role: "Director - Program Development", image: `${MEDIA}/2025/02/Rouf_photo-Photoroom.png`, group: "Leadership Team" },
          { name: "Md. Aminul Moven", role: "Director - Climate Change and Risk Mitigation", image: `${MEDIA}/2025/03/Md.-Aminul-Moven.png`, group: "Leadership Team" },
          { name: "Syeda Hafsa Khan Ema", role: "Diversity & Inclusion Champion", image: `${MEDIA}/2025/09/dsdsd.jpg`, group: "Leadership Team" },
          { name: "Ashraful Alam", role: "Director - Livelihood & Economic Growth", image: `${MEDIA}/2025/03/Ashraful-Alam-Pradhan.png`, group: "Leadership Team" },
        ],
      },
      {
        heading: "Executive Board",
        people: [
          { name: "Md. Moshiur Rahman", role: "Chairman", image: `${MEDIA}/2025/03/Md.-Moshiur-Rahman.png`, group: "Executive Board" },
          { name: "Asif Kibria", role: "Vice - Chairman", image: `${MEDIA}/2025/03/Asif-Kibria-1.png`, group: "Executive Board" },
          { name: "Md. Adam Ali", role: "Treasurer", image: `${MEDIA}/2025/03/Md.-Adam-Ali.png`, group: "Executive Board" },
          { name: "Mahbub Rahman", role: "Member", image: `${MEDIA}/2025/03/Mahbub-Rahman.png`, group: "Executive Board" },
          { name: "Abu Noman Faruq Ahmmed", role: "Member", image: `${MEDIA}/2025/03/Professor-Abu-Noman-Faruq-Ahmmed.png`, group: "Executive Board" },
          { name: "Dr. Khaleda Islam", role: "Member", image: `${MEDIA}/2025/03/Dr-Khaleda-Islam-e1743068921520.png`, group: "Executive Board" },
          { name: "Md. Farhad Zamil", role: "Member Secretary", image: `${MEDIA}/2025/03/Md-farhad-Zamil-e1743068791373.png`, group: "Executive Board" },
        ],
      },
      {
        heading: "Advisory Board",
        people: [
          { name: "Dr M A Sattar Mandal", role: "Principal Advisor", image: `${MEDIA}/2025/03/Dr-M-A-Sattar-Mandal-e1743069010957.png`, group: "Advisory Board" },
          { name: "Olga Speckhardt", role: "Advisor", image: `${MEDIA}/2025/03/Olga-Speckhardt-300-x-220-px.png`, group: "Advisory Board" },
          { name: "Yuan Zhou", role: "Advisor", image: `${MEDIA}/2025/03/Yuan-Zhou-e1743069115109.png`, group: "Advisory Board" },
        ],
      },
    ],
  },
  kenya: {
    title: "Africa – Our Leadership",
    groups: [
      {
        heading: "Leadership Team",
        people: [
          { name: "Akinyi Linda Koi", role: "Executive Director", image: `${MEDIA}/2025/02/Frame-2147223442.png`, group: "Leadership Team" },
          { name: "Faith Mbugua", role: "Business Development and Programs Support", image: `${MEDIA}/2025/02/Passport-pic-.jpg`, group: "Leadership Team" },
          { name: "Harriet Nasha", role: "HR and Compliance", image: `${MEDIA}/2025/02/Harriet-Nasha-1.png`, group: "Leadership Team" },
          { name: "George Njuguna", role: "Program Manager, Seeds Systems and Partnerships", image: `${MEDIA}/2025/02/Frame-2147223446.png`, group: "Leadership Team" },
          { name: "Magolo Stephen Okeyo", role: "Manager, Monitoring, Evaluation, Learning & Communications", image: `${MEDIA}/2025/06/Magolo-Stephen-Okeyo.jpg`, group: "Leadership Team" },
        ],
      },
      {
        heading: "Board of Directors",
        people: [
          { name: "Mandla Nkomo", role: "Chair and Member, Board of Directors", image: `${MEDIA}/2025/02/Mandla-Nkomo.jpg`, group: "Board of Directors" },
          { name: "Anne Mbaabu", role: "Member, Board of Directors", image: `${MEDIA}/2025/02/Frame-2147223447.png`, group: "Board of Directors" },
          { name: "Akinyi Linda Koi", role: "Executive Director", image: `${MEDIA}/2025/02/Frame-2147223442.png`, group: "Board of Directors" },
        ],
      },
    ],
  },
};

/* ------------------------------------------------------------------ *
 * Projects & programmes
 * ------------------------------------------------------------------ */

export type Project = {
  title: string;
  country: string;
  theme: string;
  summary: string;
  image: string;
  href: string;
  status: string;
};

export const PROJECTS: Project[] = [];

export const PROJECTS_EMPTY_TEXT =
  "There are currently no projects to display. Stay tuned for exciting updates coming soon!";

/* ------------------------------------------------------------------ *
 * Reports & publications
 * ------------------------------------------------------------------ */

export type Publication = {
  title: string;
  category: string;
  date: string;
  image: string;
  fileUrl: string;
};

export const PUBLICATIONS: Publication[] = [
  {
    title: "Implementation Pathways for FY27 Budget Priorities for Crop Agriculture From Allocation to Impact",
    category: "Report",
    date: "30 June 2026",
    image: `${MEDIA}/2026/07/Screenshot_1.png`,
    fileUrl: `${MEDIA}/2026/07/Crop-Agriculture-Roundtable_Insights-Brief_SAF_LCP_Final.pdf`,
  },
  {
    title: "Food and Nutrition Messages for Better Health",
    category: "Publication",
    date: "21 January 2026",
    image: `${MEDIA}/2026/01/WhatsApp-Image-2026-01-21-at-19.29.34.jpeg`,
    fileUrl: `${MEDIA}/2026/01/Food-and-Nutrition-Messages-for-Better-Health.pdf`,
  },
  {
    title: "China-Africa Agriculture Value Chain Opportunities 2025: In-depth Market Research Study for Avocado, Cassava and Red Chili Peppers in Kenya",
    category: "Report",
    date: "08 January 2026",
    image: `${MEDIA}/2026/01/WhatsApp-Image-2026-01-08-at-16.21.52.jpeg`,
    fileUrl: `${MEDIA}/2026/01/China-Africa-Ag-Value-chain-In-depth-Market-Research-Kenya.pdf`,
  },
  {
    title: "China-Africa Agriculture Value Chain Opportunities 2025: In-depth Market Research Study for Avocado, Cassava and Red Chili Peppers in Tanzania",
    category: "Report",
    date: "08 January 2026",
    image: `${MEDIA}/2026/01/WhatsApp-Image-2026-01-08-at-16.17.36.jpeg`,
    fileUrl: `${MEDIA}/2026/01/China-Africa-Ag-Value-chain-In-depth-Market-Research-Tanzania.pdf`,
  },
  {
    title: "Bangladesh Agro Conclave 2025",
    category: "Report",
    date: "25 May 2025",
    image: `${MEDIA}/2026/01/WhatsApp-Image-2026-01-01-at-18.36.53.jpeg`,
    fileUrl: `${MEDIA}/2026/01/Bangladesh-Agro-Conclave-2025_Event-Report_LCP-SAF_compressed.pdf`,
  },
  {
    title: "Advancing Mango Production and Forward Marketing in Bangladesh",
    category: "Report",
    date: "14 December 2025",
    image: `${MEDIA}/2025/12/WhatsApp-Image-2025-12-14-at-17.12.15.jpeg`,
    fileUrl: `${MEDIA}/2025/12/Advancing-Mango-Production-and-Forward-Marketing-in-Bangladesh_SAF-Bangladesh.pdf`,
  },
  {
    title: "Syngenta Foundation Farmers’ Hub Impact Insights",
    category: "Impact Assessment",
    date: "30 September 2020",
    image: `${MEDIA}/2025/08/WhatsApp-Image-2025-08-31-at-13.08.21-1.jpeg`,
    fileUrl: `${MEDIA}/2025/08/60-Decibels-Results-@-Syngenta-Foundation_SAF-Bangladesh_External-1.pdf`,
  },
  {
    title: "Seed policy harmonization in COMESA and SADC: The case of Zambia",
    category: "Agriculture",
    date: "16 November 2021",
    image: `${MEDIA}/2025/03/medium-shot-smiley-farmer-cornfield-scaled-e1741410155205.jpg`,
    fileUrl: `${MEDIA}/2025/03/zambia_case_study_final_edit_8_march_2019_clean.pdf`,
  },
  {
    title: "Definitions, needs, and success — The Foundation’s position on smallholder farmers",
    category: "Agriculture",
    date: "05 October 2021",
    image: `${MEDIA}/2025/03/farm-worker-driving-tractor-spraying-green-meadow-generated-by-ai-scaled-e1741409952547.jpg`,
    fileUrl: `${MEDIA}/2025/03/sfsa_smallholders_paper-min.pdf`,
  },
  {
    title: "Case study on regulation of vegetable crops in Kenya",
    category: "Agriculture",
    date: "02 March 2025",
    image: `${MEDIA}/2025/03/bunch-organic-vegetables-sale-market-stall-scaled.jpg`,
    fileUrl: `${MEDIA}/2025/03/kenya_vegetable_regulation_case_study_may_2022.pdf`,
  },
  {
    title: "Manuel Production de semences de riz — Guide de formation",
    category: "Agriculture",
    date: "18 February 2025",
    image: `${MEDIA}/2025/02/Mask-group-2.png`,
    fileUrl: `${MEDIA}/2025/02/wur_formation_riz_2015-1.pdf`,
  },
  {
    title: "Report on supporting flood-affected Santal community",
    category: "Agriculture",
    date: "05 March 2025",
    image: `${MEDIA}/2025/02/Mask-group-1.png`,
    fileUrl: `${MEDIA}/2025/03/sfsa_crops_and_cropping_systems-min.pdf`,
  },
  {
    title: "Report on calibrating and validating an ICT-based decision support system for nutrient management for rice in West Africa",
    category: "Food & Nutrition",
    date: "19 February 2025",
    image: `${MEDIA}/2025/02/West-Africa.png`,
    fileUrl: `${MEDIA}/2025/02/riceadvice_report-1.pdf`,
  },
  {
    title: "Manual on regional seed regulations in the Common Market for Eastern and Southern Africa (COMESA)",
    category: "Seed Systems",
    date: "19 February 2025",
    image: `${MEDIA}/2025/02/MANUAL-ON-REGIONAL.png`,
    fileUrl: `${MEDIA}/2025/02/manual_on_comesa_regional_seed_regulations_final_19_february_2019.pdf`,
  },
  {
    title: "White Paper commissioned by Crops to End Hunger, February 2021",
    category: "Science",
    date: "19 February 2025",
    image: `${MEDIA}/2025/02/ACCELERATING-THE-DELIVE-1.png`,
    fileUrl: `${MEDIA}/2025/02/White-Paper-commissioned-by-Crops-to-End-Hunger-February-2021-1.pdf`,
  },
];

/* ------------------------------------------------------------------ *
 * EOI & tenders
 * ------------------------------------------------------------------ */

export type Tender = { title: string; issued: string; closing: string; fileUrl: string; closed?: boolean };

export const TENDERS: Tender[] = [
  {
    title: "Gender Consultant — Gender-Transformative Communication Strategy",
    issued: "17th December 2026",
    closing: "4th of January 2027",
    fileUrl: `${MEDIA}/2026/12/SAF-Africa-ToR-Gender-Consultant-MIND.pdf`,
  },
  {
    title: "Tender Notice on: Provision of ICT Support, Maintenance, and Managed Services",
    issued: "23rd November 2026",
    closing: "4th December 2026",
    fileUrl: `${MEDIA}/2026/11/Provision-of-ICT-Support-Maintenance-and-Managed-Services_SAF-Africa.pdf`,
  },
  {
    title: "Develop an End-to-End Curriculum Avocado Production, Aggregation and Export to China",
    issued: "10 October 2026",
    closing: "16 October 2026",
    fileUrl: `${MEDIA}/2026/10/Export-Cirriculum-ToR_Africa-Avocado-to-China.pdf`,
  },
  {
    title: "Request for Proposal (RFP): Tender Notice for Household Survey Data Collection and Data Cleaning in the Barind Region",
    issued: "01 October 2026",
    closing: "05 October 2026",
    fileUrl: `${MEDIA}/2026/10/ToR-Household-Survey-BARIND_ADB_SAF.pdf`,
  },
  {
    title: "Request for Quotation (RFQ) — Tender Notice for Sapling (Mango) Supply",
    issued: "16 August 2026",
    closing: "22 August 2026",
    fileUrl: `${MEDIA}/2026/08/SAF-RFQ_-Sapling-Mango-Supply.pdf`,
  },
  {
    title: "A comparative affordability assessment of agroecological and conventional nutritious foods in Kenya",
    issued: "9 February 2026",
    closing: "23 February 2026",
    fileUrl: `${MEDIA}/2026/02/SAF-A_AE_Affordability_ToR_Kenya.pdf`,
  },
  {
    title: "TOR for the Endline Survey of Project CRAAB",
    issued: "20th November 2025",
    closing: "30th November 2025",
    fileUrl: `${MEDIA}/2025/11/ToR_CRAAB_EndLine-Survey.pdf`,
  },
  {
    title: "Tender Notice for Sheep (Garol) Supply",
    issued: "17th June 2025",
    closing: "30 June 2025",
    fileUrl: `${MEDIA}/2025/06/Tender.docx`,
  },
];

/* ------------------------------------------------------------------ *
 * Photo gallery
 * ------------------------------------------------------------------ */

export type PhotoAlbum = { title: string; count: number; cover: string; images: string[] };

export const PHOTO_ALBUMS: PhotoAlbum[] = [
  {
    title: "CHEF project Centres of Excellence (CoE) launch on 1st April 2026 in Nyandarua, Kenya",
    count: 33,
    cover: `${MEDIA}/2026/04/WhatsApp-Image-2026-04-22-at-09.39.28-1.jpeg`,
    images: [
      `${MEDIA}/2026/04/WhatsApp-Image-2026-04-22-at-09.39.28-1.jpeg`,
      `${MEDIA}/2026/04/WhatsApp-Image-2026-04-22-at-09.39.29-2.jpeg`,
      `${MEDIA}/2026/04/WhatsApp-Image-2026-04-22-at-09.39.30-1.jpeg`,
    ],
  },
  {
    title: "Awareness raising for crop insurance",
    count: 5,
    cover: `${MEDIA}/2025/02/Audio-announcement.jpg`,
    images: [
      `${MEDIA}/2025/02/Audio-announcement.jpg`,
      `${MEDIA}/2025/02/Billboard-for-crop-insurance-promotion-scaled.jpg`,
      `${MEDIA}/2025/02/Farmers-literacy-meeting-scaled.jpg`,
    ],
  },
  {
    title: "Farmers’ Hubs in Bangladesh",
    count: 3,
    cover: `${MEDIA}/2025/02/A-Farmers-Hub-in-Farming-Smart-Model-Village.jpeg`,
    images: [
      `${MEDIA}/2025/02/A-Farmers-Hub-in-Farming-Smart-Model-Village.jpeg`,
      `${MEDIA}/2025/02/A-Farmers-Hub-in-Rajshahi.jpg`,
      `${MEDIA}/2025/02/Forward-marketing-of-Mango-from-FH.jpg`,
    ],
  },
  {
    title: "Payout to farmers for crop insurance",
    count: 4,
    cover: `${MEDIA}/2025/02/A-farmer-received-payout.jpg`,
    images: [
      `${MEDIA}/2025/02/A-farmer-received-payout.jpg`,
      `${MEDIA}/2025/02/Farmer-received-payout-scaled.jpg`,
      `${MEDIA}/2025/02/Payout-distribution-to-farmers-scaled.jpg`,
    ],
  },
  {
    title: "Seed Processing Facility Launch and Handover at KALRO",
    count: 14,
    cover: `${MEDIA}/2025/04/d16408c7-106d-473d-81b3-256dbe176777.jpeg`,
    images: [
      `${MEDIA}/2025/04/d16408c7-106d-473d-81b3-256dbe176777.jpeg`,
      `${MEDIA}/2025/04/f5339268-b194-4c03-a51f-00f40bcc0e8e.jpeg`,
      `${MEDIA}/2025/04/392ad1c6-8b28-4926-b5e1-6dbc2e53a7d8.jpeg`,
    ],
  },
  {
    title: "Market photos taken during Advisory board visit, 1–4th July 2024, Bungoma",
    count: 7,
    cover: `${MEDIA}/2025/05/DSC_4317-1-scaled.jpg`,
    images: [`${MEDIA}/2025/05/DSC_4317-1-scaled.jpg`, `${MEDIA}/2025/05/DSC_4338-scaled.jpg`, `${MEDIA}/2025/05/DSC_4370-1-scaled.jpg`],
  },
  {
    title: "National Food Systems Launch, 15–16th April 2025, Nairobi",
    count: 18,
    cover: `${MEDIA}/2025/05/DSC_0648-scaled.jpg`,
    images: [`${MEDIA}/2025/05/DSC_0648-scaled.jpg`, `${MEDIA}/2025/05/DSC_0824-scaled.jpg`, `${MEDIA}/2025/05/DSC_0913-scaled.jpg`],
  },
  {
    title: "NICE Bungoma Food Safety Launch, 5th December 2024",
    count: 5,
    cover: `${MEDIA}/2025/05/DSC_1013-scaled.jpg`,
    images: [`${MEDIA}/2025/05/DSC_1013-scaled.jpg`, `${MEDIA}/2025/05/DSC_1245-Edited-scaled.jpg`, `${MEDIA}/2025/05/DSC_1368-Edited-scaled.jpg`],
  },
];

export const GALLERY_BANNERS = {
  photo: `${MEDIA}/2025/02/photo-gallery-scaled.jpg`,
  video: `${MEDIA}/2025/02/who-we-are-scaled.jpg`,
  reports: `${MEDIA}/2025/02/reports-and-publications-scaled.jpg`,
  tender: `${MEDIA}/2025/02/cta-banner.jpg`,
  impact: `${MEDIA}/2025/02/reports-and-publications-scaled.jpg`,
  projects: `${MEDIA}/2025/02/who-we-are-scaled.jpg`,
};

/* ------------------------------------------------------------------ *
 * Donors & partners — the logo wall on /donors-and-partners
 * ------------------------------------------------------------------ */

export type Partner = { name: string; logo: string; href: string; category: string };

/**
 * The logos that ship with the site, in the order the reference site shows them.
 *
 * Most of the reference logos have no readable name in the file path, so those
 * arrive as "Partner 01", "Partner 02"… — rename each one in admin → Donors &
 * Partners as you go. The well-known ones are named already.
 */
const PARTNER_FILES = [
  "image38-1.png",
  "image3-4.png",
  "image11-3.png",
  "images-1.png",
  "images.png",
  "663a576ae7ac6ab6d5c72af8_scbfs-black-1-2.png",
  "IFC.png",
  "the-nature-conservancy-logo-png_seeklogo-409536-e1743070963419.png",
  "image2.png",
  "images-1.jpeg",
  "image2-3.png",
  "image20-1.png",
  "image_1.jpeg",
  "CABI-Logo_Accessible_RGB.png",
  "image8-2.png",
  "image36.png",
  "image7-2.png",
  "IDH.png",
  "image29-1.png",
  "image40.png",
  "eth-zurich-logo.png",
  "Sight-and-Life-logo.png",
  "image12-3.png",
  "image45.png",
  "image47-e1743072848173.png",
  "image23.png",
  "image42.png",
  "image29.jpg",
  "image26-2.png",
  "image25.webp",
  "image10.png",
  "image6-3-e1743070657339.png",
  "image22-1.png",
  "image44.png",
  "pran-logo-61EDC725ED-seeklogo.com_.png",
  "image24-1.png",
  "image33.png",
  "image31.png",
  "image5-1.jpg",
  "image3-2-e1743081845942.png",
  "image30.png",
  "kishibazar.png",
  "image36.jpg",
  "image10-1.jpg",
  "images-e1743068233825.jpeg",
  "image26.png",
  "image19-1-e1743082136545.png",
  "image33-2.png",
  "image34.png",
  "1690137006571-e1743071315587.jpeg",
];

/** Logos the reference site keeps in its March 2025 upload folder. */
const MARCH_FILES = new Set([
  "images-1.png",
  "images.png",
  "the-nature-conservancy-logo-png_seeklogo-409536-e1743070963419.png",
  "images-1.jpeg",
  "image_1.jpeg",
  "CABI-Logo_Accessible_RGB.png",
  "IDH.png",
  "image25.webp",
  "pran-logo-61EDC725ED-seeklogo.com_.png",
  "kishibazar.png",
  "images-e1743068233825.jpeg",
  "1690137006571-e1743071315587.jpeg",
]);

/** Partners whose name can be read from the file name. */
const KNOWN_PARTNERS: Record<string, string> = {
  "eth-zurich-logo.png": "ETH Zurich",
  "Sight-and-Life-logo.png": "Sight and Life",
  "CABI-Logo_Accessible_RGB.png": "CABI",
  "IFC.png": "International Finance Corporation (IFC)",
  "IDH.png": "IDH",
  "kishibazar.png": "Kishibazar",
  "663a576ae7ac6ab6d5c72af8_scbfs-black-1-2.png": "SACB Foundation",
  "the-nature-conservancy-logo-png_seeklogo-409536-e1743070963419.png": "The Nature Conservancy",
  "pran-logo-61EDC725ED-seeklogo.com_.png": "PRAN-RFL Group",
};

export const PARTNERS: Partner[] = PARTNER_FILES.map((file, index) => ({
  name: KNOWN_PARTNERS[file] ?? `Partner ${String(index + 1).padStart(2, "0")}`,
  logo: `${MEDIA}/${MARCH_FILES.has(file) ? "2025/03" : "2025/02"}/${file}`,
  href: "",
  category: "Partner",
}));

export const PARTNER_PAGE_COPY = {
  title: "Donors & Partners",
  heading: "Join Us as a Valued Partner",
  paragraphs: [
    "At SAF, we believe lasting impact comes from strong partnerships. Whether you’re a government entity, development organization, private sector leader, research institution, or donor, we invite you to collaborate in driving sustainable agricultural solutions for smallholder farmers.",
    "Together, we can innovate, build resilience, and scale impactful projects & programs that transform smallholders’ lives. Join us in shaping a sustainable agricultural future.",
  ],
  ctaLabel: "Join Now",
  ctaHref: "/donation",
  banner: `${MEDIA}/2025/02/donors-and-partners.jpg`,
};
