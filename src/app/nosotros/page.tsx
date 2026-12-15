import type { Metadata } from "next";
import AboutIntro from "@/components/about/AboutIntro";
import MissionVision from "@/components/about/MissionVision";
import CorporateValues from "@/components/about/CorporateValues";
import MultidisciplinaryTeam from "@/components/about/MultidisciplinaryTeam";
import AboutClosing from "@/components/about/AboutClosing";
import { ABOUT_CONTENT } from "@/lib/aboutContent";

export const metadata: Metadata = {
  title: ABOUT_CONTENT.metadata.title,
  description: ABOUT_CONTENT.metadata.description,
  // Preserved until final visual review, photography confirmation, and launch approval
  robots: {
    index: false,
    follow: false,
  },
};

export default function NosotrosPage() {
  return (
    <main className="flex-1 bg-[#0a0a0a] text-[#f5f5f5] selection:bg-red-600 selection:text-white">
      <AboutIntro />
      <MissionVision />
      <CorporateValues />
      <MultidisciplinaryTeam />
      <AboutClosing />
    </main>
  );
}
