export type Project = {
  title: string;
  date?: string;
  imageSrc: string;
  imageAlt?: string;
  href?: string;
  category?: string;
  details?: string;
  location?: string;
};

export const GALLERY_ITEMS: Project[] = [
  {
    title: "Night Sky 01",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797456927102-w52y5fpy.jpg",
    imageAlt: "Night Sky Astrophotography 1",
    category: "Astrophotography",
    details: "Deep night-sky exposure capturing stellar constellations and dark celestial space.",
    href: "#contact-arch-window"
  },
  {
    title: "Night Sky 02",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797456927104-avpukszv.jpg",
    imageAlt: "Night Sky Astrophotography 2",
    category: "Astrophotography",
    details: "Fine art astrophotography print showcasing rich starry fields and cosmic luminescence.",
    href: "#contact-arch-window"
  },
  {
    title: "Night Sky 03",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797456927105-xknxzuly.jpg",
    imageAlt: "Night Sky Astrophotography 3",
    category: "Astrophotography",
    details: "Long exposure night photograph framing distant nebulae and star formations.",
    href: "#contact-arch-window"
  },
  {
    title: "Night Sky 04",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797456927106-drefajic.jpg",
    imageAlt: "Night Sky Astrophotography 4",
    category: "Astrophotography",
    details: "Atmospheric astrophotography depicting deep nocturnal sky gradients.",
    href: "#contact-arch-window"
  },
  {
    title: "Night Sky 05",
    imageSrc: "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797456927107-dy5czmzc.jpg",
    imageAlt: "Night Sky Astrophotography 5",
    category: "Astrophotography",
    details: "Astrophotography print capturing serene night skies and starry expanse.",
    href: "#contact-arch-window"
  }
];

export const HERO_SCREENS: string[] = GALLERY_ITEMS.map((item) => item.imageSrc);
