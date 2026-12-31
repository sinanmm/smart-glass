import { LandingPageView, landingMetadata } from "@/features/landing/LandingPageView";

export const metadata = landingMetadata("applications/medical-space");

export default function Page() {
  return <LandingPageView slug="applications/medical-space" />;
}
