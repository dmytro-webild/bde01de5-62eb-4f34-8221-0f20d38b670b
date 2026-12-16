import ScreenWellHero from "@/components/showcase/ScreenWellHero";
import GalleryArchTrack from "@/components/sections/gallery/GalleryArchTrack";
import AboutMeSection from "@/components/sections/about/AboutMeSection";
import FaqBlurAccordion from "@/components/sections/faq/FaqBlurAccordion";
import ContactArchWindow from "@/components/sections/contact/ContactArchWindow";
import LoaderArchRise from "@/components/loaders/LoaderArchRise";
import { GALLERY_ITEMS, HERO_SCREENS } from "@/data/galleryData";

export default function HomePage() {
  return (
    <>
      <LoaderArchRise
        label="Jack Davis Photography"
      />

      <div id="hero" data-webild-section="ScreenWellHero" data-webild-section-id="ScreenWellHero-1" data-section="hero" data-scene>
        <ScreenWellHero
          title="From the front row to the middle of nowhere."
          subtitle="Photography by Jack Davis"
          label="( ©2026 Jack Davis )"
          primaryButton={{
            text: "Gallery",
            href: "#gallery"
          }}
          secondaryButton={{
            text: "View Print Shop",
            href: "#gallery"
          }}
          screens={HERO_SCREENS}
        />
      </div>

      <div id="gallery" data-webild-section="GalleryArchTrack" data-webild-section-id="GalleryArchTrack-1" data-section="gallery" data-scene data-gallery>
        <GalleryArchTrack
          title="Selected Works"
          label="( ©2026 Jack Davis )"
          items={GALLERY_ITEMS}
        />
      </div>

      <div id="about" data-webild-section="AboutMeSection" data-webild-section-id="AboutMeSection-1" data-section="about">
        <AboutMeSection />
      </div>

      <div id="faq" data-webild-section="FaqBlurAccordion" data-webild-section-id="FaqBlurAccordion-1" data-section="faq">
        <FaqBlurAccordion
          title="Frequently Asked Questions"
          description="Everything you need to know about booking photography sessions and inquiring about fine art gallery prints."
          items={[
            {
              title: "What areas do you cover for photo sessions?",
              description: "I am based in the Pacific Northwest but frequently travel worldwide for landscape, portrait, and architectural assignments."
            },
            {
              title: "How do I purchase fine art prints?",
              description: "Our direct online shop is launching soon. In the meantime, send an inquiry through the contact form specifying the image and desired print dimensions."
            },
            {
              title: "Can I order custom sizes or framing?",
              description: "Yes, I offer custom print sizing, border finishes, and archival framing options for all landscape and architectural photography."
            },
            {
              title: "Are your gallery prints limited edition?",
              description: "Selected landscape prints are released in limited runs to ensure exclusivity, and each arrives with a signed certificate of authenticity."
            },
            {
              title: "How do I book a portrait or architectural session?",
              description: "Submit an inquiry via the contact form with your project details. Portrait sessions start at $295, and architectural projects begin at $595."
            },
            {
              title: "When will I receive my final digital gallery?",
              description: "Edited digital galleries for portrait and architectural projects are typically delivered within two to three weeks of the shoot date."
            }
          ]}
        />
      </div>

      <div id="contact-arch-window" data-webild-section="ContactArchWindow" data-webild-section-id="ContactArchWindow-1" data-section="contact-arch-window">
        <ContactArchWindow
          title="Discuss your project or print inquiry"
          description="Ready to collaborate? Reach out to discuss your upcoming photography session or inquire about limited fine art prints."
          projectTypes={[
            "Landscape Commission",
            "Portrait Session",
            "Architectural Project",
            "Fine Art Print Inquiry"
          ]}
          submitText="Send Message"
          successTitle="Message received"
          successDescription="Thank you for reaching out. Jack will review your details and reply within 24 hours."
          sendingText="Sending..."
          errorText="Unable to send. Please try again."
          fields={{
            name: "Your Name",
            email: "Email Address",
            projectType: "Session or Print Type",
            message: "Project Details or Inquiry"
          }}
        />
      </div>
    </>
  );
}
