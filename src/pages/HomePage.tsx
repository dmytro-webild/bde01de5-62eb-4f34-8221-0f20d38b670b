import ScreenWellHero from "@/components/showcase/ScreenWellHero";
import GalleryArchTrack from "@/components/sections/gallery/GalleryArchTrack";
import AboutMeSection from "@/components/sections/about/AboutMeSection";
import TestimonialStackPortraits from "@/components/sections/testimonial/TestimonialStackPortraits";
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

      <div id="testimonial" data-webild-section="TestimonialStackPortraits" data-webild-section-id="TestimonialStackPortraits-1" data-section="testimonial">
        <TestimonialStackPortraits
          label="What Clients Say"
          items={[
            {
              quote: "Jack captured our new timber pavilion with incredible depth and precision. The natural light control and sharp architectural framing were phenomenal.",
              name: "Kevin Kelly",
              role: "Architectural Client",
              imageSrc: "https://img.b2bpic.net/free-photo/business-concept-portrait-handsome-handsome-business-man-suit-smiling-siting-work-office-with-serious-depressed-expression-isolated-white-background-copy-space_1258-103935.jpg",
              imageAlt: "Business Concept Portrait handsome handsome business man in suit smiling and siting in work office with serious and depressed expression Isolated White Background Copy Space"
            },
            {
              quote: "The monochrome landscape print I ordered arrived perfectly packaged. The gallery-grade archival paper brings out every subtle gradient of the misty peaks.",
              name: "Leah Graham",
              role: "Fine Art Print Collector",
              imageSrc: "https://img.b2bpic.net/free-photo/beautiful-woman-cafe_273609-12701.jpg",
              imageAlt: "Beautiful woman at a cafe"
            },
            {
              quote: "Jack made our outdoor family portrait session effortless. His relaxed direction yielded authentic, timeless photographs we will cherish forever.",
              name: "Callum Patel",
              role: "Portrait Client",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-handsome-smiling-model-sexy-stylish-man-dressed-checkered-shirt-jeans-fashion-hipster-male-posing-near-blue-studio-isolated_158538-25027.jpg",
              imageAlt: "Portrait of handsome smiling model Sexy stylish man dressed in checkered shirt and jeans Fashion hipster male posing near blue in studio Isolated"
            },
            {
              quote: "Working with Jack on our boutique hotel showcase was seamless. His gallery aesthetic and eye for clean shadows elevated our entire brand launch.",
              name: "Jessica Henderson",
              role: "Commercial Client",
              imageSrc: "https://img.b2bpic.net/free-photo/positive-smiling-woman-with-collected-hair-wearing-white-shirt_291650-656.jpg",
              imageAlt: "Positive smiling woman with collected hair wearing white shirt"
            }
          ]}
        />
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
