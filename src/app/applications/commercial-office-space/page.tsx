import { LandingPageView, landingMetadata } from "@/features/landing/LandingPageView";

export const metadata = landingMetadata("applications/commercial-office-space");

export default function Page() {
  return <LandingPageView slug="applications/commercial-office-space" />;
}
