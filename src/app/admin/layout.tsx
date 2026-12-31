import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Dashboard" },
  robots: { index: false, follow: false },
};

// Every page here depends on the session, so nothing can be served before the server has checked it.
export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="crystal-section-ice min-h-[calc(100vh-88px)] py-8 lg:py-12">{children}</div>;
}
