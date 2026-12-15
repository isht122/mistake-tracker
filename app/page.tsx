import type { Metadata } from "next";
import RootRouteView from "@/components/RootRouteView";

const LANDING_TITLE =
  "Mistake Tracker — Write your mistakes. Review them on time.";
const LANDING_DESCRIPTION =
  "Takes a few seconds to add. Reminds you when to review. Keep your study mistakes by subject and review what is due today.";

export const metadata: Metadata = {
  title: LANDING_TITLE,
  description: LANDING_DESCRIPTION,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: LANDING_TITLE,
    description: LANDING_DESCRIPTION,
    type: "website",
    siteName: "Mistake Tracker",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: LANDING_TITLE,
    description: LANDING_DESCRIPTION,
  },
};

export default function RootPage() {
  return <RootRouteView />;
}
