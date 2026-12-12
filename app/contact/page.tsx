import type { Metadata } from "next";
import { ContactLinks } from "@/components/contact/contact-links";
import { StickerPicker } from "@/components/home/sticker-picker";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";

export const metadata: Metadata = {
  title: "Contact",
  description: "Open to meaningful conversations, engineering opportunities and collaboration. Reach Freyza on LinkedIn or by email, and see the code on GitHub.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div data-ends="white">
      <PageIntro index="05" eyebrow="Contact" title="So… what brings you here?">
        I&apos;m open to meaningful conversations, engineering opportunities and collaboration.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <StickerPicker />
          <ContactLinks />
        </div>
      </Band>
    </div>
  );
}
