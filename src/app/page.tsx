import type { Metadata } from "next";
import { SpacePortfolio } from "@/components/space/SpacePortfolio";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <SpacePortfolio />;
}
