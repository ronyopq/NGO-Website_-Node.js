import { CountryLeadership, countryLeadershipMetadata } from "@/components/country-leadership";

export const dynamic = "force-dynamic";
export const generateMetadata = () => countryLeadershipMetadata("kenya");

export default function Page() {
  return <CountryLeadership slug="kenya" />;
}
