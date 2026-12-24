import { CountryContact, countryContactMetadata } from "@/components/country-contact";

export const dynamic = "force-dynamic";
export const generateMetadata = () => countryContactMetadata("switzerland");

export default function Page() {
  return <CountryContact slug="switzerland" />;
}
