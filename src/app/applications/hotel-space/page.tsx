import { LandingPageView, landingMetadata } from "@/features/landing/LandingPageView";

export const metadata = landingMetadata("applications/hotel-space");

export default function Page() {
  return <LandingPageView slug="applications/hotel-space" />;
}
