import { CountryContact, countryContactMetadata } from "@/components/country-contact";

export const dynamic = "force-dynamic";
export const generateMetadata = () => countryContactMetadata("bangladesh");

export default function Page() {
  return <CountryContact slug="bangladesh" />;
}
