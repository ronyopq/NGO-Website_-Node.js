import { CountryPage, countryMetadata } from "@/components/country-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => countryMetadata("bangladesh");

export default function Page() {
  return <CountryPage slug="bangladesh" />;
}
