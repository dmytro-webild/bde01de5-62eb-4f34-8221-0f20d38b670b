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

      <div id="gallery" className="relative z-10 -mt-[20svh] md:-mt-[25svh]" data-webild-section="GalleryArchTrack" data-webild-section-id="GalleryArchTrack-1" data-section="gallery" data-scene data-gallery>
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
              description: "I’m originally from the Pacific Northwest and currently in Taiwan. Please get in touch to discuss a location."
            },
            {
              title: "How do I purchase fine art prints?",
              description: (
                <>
                  <a href="mailto:jackhdavis@gmail.com" className="underline hover:text-accent transition-colors">
                    Inquire for pricing and shipping
                  </a>
                  . Please include the photograph, preferred size, and delivery destination. Every piece is personally hand-signed by Jack Davis. You can select from different paper types, border sizes, dimensions, and optional framing. Contact me to book a call where I can briefly discuss bringing your vision to life.
                </>
              )
            },
            {
              title: "What printing & framing options are available?",
              description: "Every fine art print is fully customizable. You can select from different paper types (museum cotton rag, smooth matte, or textured archival paper), custom border sizes, exact dimensions, and optional archival framing. Contact me to book a call where I can briefly discuss bringing your vision to life."
            },
            {
              title: "Are your gallery prints limited edition?",
              description: "Selected landscape prints are released in limited runs to ensure exclusivity; each piece is printed on archival museum paper, personally hand-signed by Jack, and accompanied by a certificate of authenticity."
            },
            {
              title: "How do I book a shoot or commission a custom photograph?",
              description: "Whether you wish to book a session or commission a custom photograph—capturing a special person, meaningful place, or unique personal idea to be preserved as a high-quality print—please share your vision through the contact form. I’ll reply with availability and a personal quote."
            },
            {
              title: "When will I receive my final digital gallery?",
              description: "Edited digital galleries for photography sessions are typically delivered within two to three weeks of the shoot date."
            }
          ]}
        />
      </div>

      <div id="contact-arch-window" data-webild-section="ContactArchWindow" data-webild-section-id="ContactArchWindow-1" data-section="contact-arch-window">
        <ContactArchWindow
          title="Book a shoot or commission a custom photograph"
          description={
            <>
              Ready to collaborate? Reach out to book a photo session, or commission a custom photograph to capture a special person, place, or idea in a fine art print. You can select from different paper types, border sizes, dimensions, and optional framing—contact me to book a call where I can briefly discuss bringing your vision to life. You may also{" "}
              <a href="mailto:jackhdavis@gmail.com" className="underline hover:text-accent transition-colors">
                inquire for pricing and shipping
              </a>.
            </>
          }
          email="jackhdavis@gmail.com"
          projectTypes={[
            "Custom Photo Commission",
            "Portrait Session",
            "Astrophotography Project",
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
