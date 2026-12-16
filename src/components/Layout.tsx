import { Outlet } from "react-router-dom";
import NavbarCrossMenu from "@/components/navbars/NavbarCrossMenu";
import FooterNewsletterReveal from "@/components/sections/footer/FooterNewsletterReveal";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="square" data-card="outline" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarCrossMenu
          brand="Jack Davis Photography"
          monogram="JHD"
          navItems={[
            {
              name: "Gallery",
              href: "/#gallery"
            },
            {
              name: "About Me",
              href: "/about"
            },
            {
              name: "Pricing",
              href: "/#contact-arch-window"
            },
            {
              name: "Reviews",
              href: "/#testimonial"
            },
            {
              name: "FAQ",
              href: "/#faq"
            },
            {
              name: "Contact",
              href: "/#contact-arch-window"
            }
          ]}
          contactLabel="jack@davisphoto.com"
          contactHref="mailto:jack@davisphoto.com"
          socials={[
            {
              label: "Instagram",
              href: "#"
            },
            {
              label: "Behance",
              href: "#"
            },
            {
              label: "LinkedIn",
              href: "#"
            }
          ]}
          introDelay={1.2}
        />
      </header>
      <main className="flex-grow" data-button="square" data-card="outline" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer" className="relative z-10 flex min-h-svh flex-col justify-end bg-card pt-[clamp(4rem,9svh,6rem)]">
        <FooterNewsletterReveal
          brand="Jack Davis Photography"
          socials={[
            {
              text: "IG",
              href: "#"
            },
            {
              text: "TW",
              href: "#"
            },
            {
              text: "LI",
              href: "#"
            }
          ]}
          message="Ready to discuss your next photography session,"
          messageMuted="or inquire about fine art print availability and architectural commissions."
          email="jack@davisphoto.com"
          newsletterTitle="Subscribe for print releases & updates"
          newsletterDescription="Receive occasional updates on new gallery collections and limited edition fine art print availability."
          submitText="Subscribe"
          links={[
            {
              text: "Gallery",
              href: "/#gallery"
            },
            {
              text: "About Me",
              href: "/about"
            },
            {
              text: "Packages",
              href: "/#contact-arch-window"
            },
            {
              text: "FAQ",
              href: "/#faq"
            },
            {
              text: "Contact",
              href: "/#contact-arch-window"
            }
          ]}
          copyright="© 2026 Jack Davis Photography. All rights reserved."
          namePlaceholder="Your Name"
          emailPlaceholder="Your Email"
          successText="Thank you for subscribing."
          sendingText="Sending..."
          errorText="Unable to send, please try again."
        />
      </footer>
    </div>
  );
}
