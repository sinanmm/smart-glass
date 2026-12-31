import { LandingPageView, landingMetadata } from "@/features/landing/LandingPageView";

export const metadata = landingMetadata("applications/residential-space");

export default function Page() {
  return <LandingPageView slug="applications/residential-space" />;
}
