/*
 * Search pages that replace pages of the previous PHP website (see legacyRedirects.ts).
 * Every statement here repeats something already published on this site; keep it that way.
 */
export interface LandingPage {
  slug: string;
  linkLabel: string;
  serviceType: string;
  title: string;
  description: string;
  badge: string;
  h1: string;
  intro: string;
  image: string;
  imageAlt: string;
  overview?: string[];
  /** Original photo of the previous website, kept at its old address. Left half clear, right half frosted. */
  photo?: { src: string; alt: string; width: number; height: number };
  /** From the company's own YouTube channel. */
  video?: { id: string; title: string };
  /** href: the page with the full details. */
  sections: { heading: string; body: string; points: string[]; href?: string }[];
  benefits?: { title: string; body: string }[];
  /** Shown when they exist and are published; matched against the live project list.
   *  Local pages (not under /applications) show projects in Kerala only. */
  projectCategories: string[];
  faqs: { q: string; a: string }[];
}

export const landingPages: LandingPage[] = [
  {
    slug: "switchable-glass-kochi",
    linkLabel: "Switchable Glass in Kochi",
    serviceType: "Switchable smart glass installation",
    title: "Switchable Glass in Kochi | Commercial & Residential Smart Glass",
    description:
      "Commercial and residential switchable glass in Kochi, Kerala, for offices, homes, hospitals and hotels. See local SG Smart Glass projects and request a quote.",
    badge: "Kochi, Kerala",
    h1: "Switchable Glass for Commercial and Residential Spaces in Kochi",
    intro:
      "SG Smart Glass supplies and installs switchable glass for offices, homes, hospitals and hotels from its base in Nedumbassery, Kochi, in Ernakulam district. The glass is clear while powered and turns frosted when switched off, so a room can be open or private without blinds.",
    image: "/images/applications/offices.jpg",
    imageAlt: "Switchable smart glass partition in an office meeting room",
    photo: { src: "/assets/images/sg-smart-glass.jpg", alt: "Switchable glass wall shown clear and frosted", width: 1600, height: 667 },
    video: { id: "d46T3dB73lo", title: "Smart glass in Kochi for homes and offices" },
    sections: [
      {
        heading: "Commercial and office space",
        body: "Meeting rooms can stay open to the floor and turn private when a confidential discussion starts.",
        points: ["Conference rooms and boardrooms", "Cabins and manager offices", "Reception areas and showrooms"],
        href: "/applications/commercial-office-space",
      },
      {
        heading: "Residential space",
        body: "Privacy, comfort and a clean look for modern homes, without curtains or blinds.",
        points: ["Bedrooms and bathrooms", "Living rooms and home offices", "Balconies and villa interiors"],
        href: "/applications/residential-space",
      },
      {
        heading: "Medical space",
        body: "Instant patient privacy on a glass surface that can be wiped clean.",
        points: ["Patient and consultation rooms", "ICU, CCU and isolation units", "Waiting areas and reception"],
        href: "/applications/medical-space",
      },
      {
        heading: "Hotel space",
        body: "Open, bright rooms that guests can make private at the touch of a switch.",
        points: ["Guest room and bathroom partitions", "Spa and wellness areas", "Conference and banquet spaces"],
        href: "/applications/hotel-space",
      },
    ],
    projectCategories: ["Commercial", "Residential", "Special Projects", "Healthcare"],
    faqs: [
      {
        q: "Who supplies the base glass?",
        a: "The client or the appointed glass supplier selects the base glass. SG Smart Glass prepares the PDLC film to the confirmed measurements and coordinates the installation.",
      },
      {
        q: "When should electrical points be planned?",
        a: "Before the glass is installed. SG usually visits the site first to explain the required electrical points and wire routes, so the wiring can be concealed.",
      },
    ],
  },
  {
    slug: "pdlc-smart-film-kochi",
    linkLabel: "PDLC Smart Film in Kochi",
    serviceType: "PDLC smart film preparation and installation",
    title: "PDLC Smart Film in Kochi, Kerala: Benefits & Variants",
    description:
      "PDLC switchable glass film prepared to measure in Kochi, Kerala. See the benefits for privacy, light and UV, compare variants and learn how it is installed.",
    badge: "PDLC Technology",
    h1: "PDLC Smart Film in Kochi, Kerala",
    intro:
      "PDLC (Polymer Dispersed Liquid Crystal) film is the layer that makes smart glass switch. SG Smart Glass cuts, terminates and tests each panel at its facility in Nedumbassery, Ernakulam district, to the confirmed size of your glass.",
    image: "/images/products/sg95-clear-view.jpg",
    imageAlt: "SG 95% Clear View PDLC smart film in its clear state",
    sections: [
      {
        heading: "How the film switches",
        body: "With power on, the liquid crystals line up and light passes straight through. With power off, they scatter the light and the glass looks frosted.",
        points: ["Power on: clear", "Power off: frosted and private", "Switches in under a tenth of a second"],
      },
      {
        heading: "Film variants",
        body: "The variants differ mainly in how clear the glass looks when it is powered. The percentage names the clarity tier; the final result also depends on the base glass.",
        points: ["SG 95% Clear View: highest clarity", "SG 91% Clear View: offices, hotels and homes", "SG 89% Clear View: cost-effective interior partitions", "SG Black Tinted: a darker look"],
      },
      {
        heading: "Preparation and installation",
        body: "The preferred method is to apply the film before the glass is installed, in a clean and controlled setup. Panels are connected and tested once the glass is fixed.",
        points: ["Site visit and electrical planning", "Film cut to confirmed glass measurements", "Film applied, glass installed, then tested"],
      },
    ],
    benefits: [
      { title: "Privacy", body: "The glass switches from transparent to opaque by switch or sensor, and still lets light through." },
      { title: "Comfort and light", body: "The frosted state softens direct sunlight and reduces glare, so rooms stay comfortable in daylight." },
      { title: "Heat reduction", body: "SG film is specified for up to 20% solar heat reduction, which eases the load on cooling." },
      { title: "UV protection", body: "99% UV protection helps protect furniture and furnishings from fading." },
      { title: "Design flexibility", body: "Use it in windows, doors, partitions, skylights and facades, in aluminium or uPVC frames." },
      { title: "Low maintenance", body: "There is no fabric to wash and no blind mechanism to repair." },
    ],
    projectCategories: ["Commercial", "Residential", "Special Projects", "Healthcare"],
    faqs: [
      {
        q: "Does PDLC film block UV and heat?",
        a: "The SG Clear View films are specified with 99% UV protection and up to 20% solar heat reduction.",
      },
      {
        q: "What warranty is available?",
        a: "Up to 5 years: a 3-year replacement warranty plus a 2-year extended warranty.",
      },
    ],
  },
  {
    slug: "privacy-smart-glass-kerala",
    linkLabel: "Privacy Smart Glass in Kerala",
    serviceType: "Automated privacy smart glass installation",
    title: "Privacy Smart Glass in Kerala with Switch & Remote Control",
    description:
      "Privacy smart glass in Kerala for homes, villas and offices, controlled by wall switch, remote or automation. Installed by SG Smart Glass, Kochi.",
    badge: "Automation & Privacy",
    h1: "Privacy Smart Glass in Kerala",
    intro:
      "Privacy smart glass changes from clear to frosted on demand, by wall switch, remote or home automation. SG Smart Glass supplies and installs it in Kochi, Ernakulam and across Kerala, with installation available all over India.",
    image: "/images/applications/residential.jpg",
    imageAlt: "Privacy smart glass used as a partition in a modern home",
    video: { id: "eqsXQIaFTOQ", title: "Privacy switchable smart glass for windows" },
    sections: [
      {
        heading: "Homes and villas",
        body: "Use one sheet of glass where you would otherwise choose between an open view and a curtain.",
        points: ["Bedroom to ensuite bathroom partitions", "Living room and home office dividers", "Home theatre partitions", "Courtyard and pool-facing glass"],
      },
      {
        heading: "Control options",
        body: "Choose the control during planning, because it affects the wiring and where the electrical points go.",
        points: ["Wall switch", "RF remote", "Home automation integration"],
      },
      {
        heading: "What to plan before you order",
        body: "Early planning gives the cleanest result, especially in a new build or renovation.",
        points: ["Fix electrical points before the glass goes in", "Confirm final glass measurements", "Ask us to assess glass that is already installed"],
      },
    ],
    projectCategories: ["Residential"],
    faqs: [
      {
        q: "Is the glass private when the power is off?",
        a: "Yes. The glass is frosted when power is off and clear only while it is powered.",
      },
      {
        q: "Does frosted smart glass make the room dark?",
        a: "No. The frosted state scatters light instead of blocking it, so daylight still reaches the room.",
      },
    ],
  },
  {
    slug: "applications/commercial-office-space",
    linkLabel: "Commercial & Office Smart Glass",
    serviceType: "Commercial and office smart glass installation",
    title: "Commercial & Office Smart Glass Solutions in Kochi, Kerala",
    description: "Commercial smart glass using PDLC switchable glass for offices, meeting rooms and cabins in Kochi, Kerala. Privacy, daylight and comfort without blinds.",
    badge: "Commercial / Office Space",
    h1: "Smart Glass for Offices & Commercial Buildings",
    intro: "Commercial smart glass changes from clear to frosted at the press of a switch. It gives offices privacy when they need it, with no curtains, blinds or extra partitions.",
    image: "/images/applications/offices.jpg",
    imageAlt: "Switchable smart glass partitions in a modern office",
    overview: [
      "When the glass is clear, natural light flows freely and the space looks open and bright. When privacy is needed, the glass turns opaque and creates a private, comfortable room.",
      "We supply smart glass for offices, meeting rooms, cabins and corporate spaces in Kochi and across Kerala. It uses PDLC switchable film and adapts easily to everyday needs."
    ],
    photo: { src: "/assets/images/best-opaque-glass-supplier-in-kerala.jpg", alt: "Smart glass window switched from clear to frosted with a remote", width: 597, height: 501 },
    video: { id: "5s0mwWXkYhM", title: "Transform your spaces with switchable smart glass" },
    sections: [
      {
        heading: "Where it is used",
        body: "Smart glass fits into many kinds of commercial space.",
        points: [
          "Corporate offices and IT parks",
          "Conference rooms and boardrooms",
          "Cabins and manager offices",
          "Reception areas and lobbies",
          "Co-working spaces",
          "Commercial buildings and showrooms"
        ]
      },
      {
        heading: "What can be customised",
        body: "Each project is prepared to its own measurements and controls.",
        points: [
          "Glass size and thickness",
          "Transparency level",
          "Power and control options",
          "Framing and design requirements"
        ]
      },
      {
        heading: "Control and automation",
        body: "Commercial smart glass can work alone or as part of a wider system.",
        points: [
          "Wall switch or remote",
          "Motion sensors and timers",
          "Building management systems (BMS)"
        ]
      }
    ],
    benefits: [
      {
        title: "Privacy on demand",
        body: "Switch from clear to opaque for meetings, presentations or sensitive discussions, without losing natural light."
      },
      {
        title: "Comfort at work",
        body: "Less glare makes a more comfortable indoor environment through the day."
      },
      {
        title: "Heat and energy",
        body: "SG film is specified for up to 20% solar heat reduction, which helps in Kochi’s warm and humid climate."
      },
      {
        title: "Professional appearance",
        body: "A clean, modern look for office interiors that clients and visitors notice."
      },
      {
        title: "Better use of space",
        body: "No bulky blinds, curtains or fixed screens, so the layout stays flexible."
      },
      {
        title: "Easy integration",
        body: "Works with switches, sensors, timers and smart controls."
      }
    ],
    projectCategories: [
      "Commercial",
      "Special Projects"
    ],
    faqs: [
      {
        q: "Is the glass private when the power is off?",
        a: "Yes. It is frosted when power is off and clear while it is powered."
      },
      {
        q: "When should the wiring be planned?",
        a: "Before the glass is installed. SG usually visits the site first to explain the electrical points and wire routes needed."
      }
    ]
  },
  {
    slug: "applications/residential-space",
    linkLabel: "Residential Smart Glass",
    serviceType: "Residential smart glass installation",
    title: "Residential Smart Glass for Homes & Villas in Kochi, Kerala",
    description: "Residential smart glass in Kochi, Kerala: switchable glass for bedrooms, bathrooms, living areas and villas. Instant privacy, daylight and a clean, modern look.",
    badge: "Residential Space",
    h1: "Residential Smart Glass for Homes & Living Spaces",
    intro: "Residential smart glass changes from clear to frosted at the touch of a switch. Homeowners control their privacy without curtains, blinds or bulky partitions.",
    image: "/images/applications/residential.jpg",
    imageAlt: "Switchable smart glass partition in a modern home",
    overview: [
      "When the glass is clear, natural light fills the room and the interior feels open and spacious. When privacy is needed, it turns opaque and creates a calm, private space.",
      "We supply switchable glass for homes, apartments and villas in Kochi and across Kerala, for rooms where privacy, style and function matter equally."
    ],
    photo: { src: "/assets/images/best-magic-glass-supplier-in-kerala.jpg", alt: "Bedroom glass partition switched from clear to frosted with a remote", width: 597, height: 501 },
    video: { id: "yNDxm2BDkMg", title: "Residential smart glass in Kochi" },
    sections: [
      {
        heading: "Where it is used",
        body: "Smart glass suits many parts of a home.",
        points: [
          "Living rooms",
          "Bedrooms and master suites",
          "Bathrooms and shower enclosures",
          "Kitchens and dining areas",
          "Home offices and study rooms",
          "Balconies, partitions and villa interiors"
        ]
      },
      {
        heading: "What can be customised",
        body: "Choose the look and the controls that suit your home.",
        points: [
          "Transparency level",
          "Power supply and control options",
          "Design and framing preferences"
        ]
      },
      {
        heading: "Smart home control",
        body: "Use it with the controls you already have in mind.",
        points: [
          "Wall switches",
          "Remotes and timers",
          "Home automation systems"
        ]
      }
    ],
    benefits: [
      {
        title: "Instant privacy",
        body: "Make bedrooms, bathrooms or a home office private without blocking natural light or closing in the space."
      },
      {
        title: "Indoor comfort",
        body: "Softer light and less glare make rooms pleasant through the day."
      },
      {
        title: "Heat and UV",
        body: "SG film is specified for 99% UV protection and up to 20% solar heat reduction."
      },
      {
        title: "Contemporary look",
        body: "A clean, elegant finish for bedrooms, bathrooms, balconies and living spaces."
      },
      {
        title: "Open, uncluttered rooms",
        body: "Without curtains, blinds or fixed partitions, the interior stays open and flexible."
      },
      {
        title: "Simple to operate",
        body: "Control it from a wall switch, remote, timer or smart home system."
      }
    ],
    projectCategories: [
      "Residential"
    ],
    faqs: [
      {
        q: "Is the glass private when the power is off?",
        a: "Yes. It is frosted when power is off and clear while it is powered."
      },
      {
        q: "Can film be added to glass that is already installed?",
        a: "Sometimes. SG assesses the existing glass, edge clearances and site conditions for each project before confirming."
      }
    ]
  },
  {
    slug: "applications/medical-space",
    linkLabel: "Smart Glass for Hospitals",
    serviceType: "Hospital and clinic smart glass installation",
    title: "Smart Glass for Hospitals & Clinics in Kochi, Kerala",
    description: "Smart glass for hospitals and clinics in Kochi, Kerala. Instant patient privacy, easy-to-clean surfaces and natural light for wards, ICUs and consultation rooms.",
    badge: "Medical Space",
    h1: "Smart Glass for Hospitals & Clinics",
    intro: "Medical smart glass changes from clear to opaque at the touch of a button. It gives patients privacy without curtains, blinds or partitions.",
    image: "/images/applications/healthcare.jpg",
    imageAlt: "Switchable smart glass partition in a healthcare facility",
    overview: [
      "Hospitals and clinics use smart glass for patient privacy, hygiene and easy maintenance. When clear, it fills rooms with natural light. When opaque, it makes the space confidential.",
      "We supply PDLC switchable glass for patient rooms, consultation areas, treatment zones, waiting areas and ICU or CCU units in Kochi and across Kerala."
    ],
    photo: { src: "/assets/images/best-switchable-glass-supplier-in-kochi.jpg", alt: "Medical cabin with smart glass doors shown clear and frosted", width: 597, height: 501 },
    sections: [
      {
        heading: "Where it is used",
        body: "Smart glass can be installed across a hospital or clinic.",
        points: [
          "Patient rooms and private wards",
          "Consultation and examination rooms",
          "ICU, CCU and isolation units",
          "Operating theatres and treatment rooms",
          "Waiting areas and reception zones",
          "Nurse stations and observation areas"
        ]
      },
      {
        heading: "What can be customised",
        body: "Panels are prepared for the needs of each facility.",
        points: [
          "Size and thickness",
          "Transparency and opacity control",
          "Framing and design requirements"
        ]
      },
      {
        heading: "Control options",
        body: "Staff can change privacy without interrupting their work.",
        points: [
          "Wall switches",
          "Remotes and timers",
          "Automation systems"
        ]
      }
    ],
    benefits: [
      {
        title: "Patient dignity",
        body: "Switch to opaque during examinations, treatment and personal care."
      },
      {
        title: "Easier hygiene",
        body: "Smooth, non-porous glass is easier to clean and disinfect than fabric dividers."
      },
      {
        title: "Natural light",
        body: "Daylight still reaches patient areas while privacy is maintained."
      },
      {
        title: "Efficient for staff",
        body: "Privacy can be changed quickly, without drawing curtains or moving screens."
      },
      {
        title: "Calmer spaces",
        body: "Modern, uncluttered interiors feel less crowded for patients and staff."
      },
      {
        title: "Flexible rooms",
        body: "One glass partition can serve both observation and private care."
      }
    ],
    projectCategories: [
      "Healthcare"
    ],
    faqs: [
      {
        q: "Is the glass private when the power is off?",
        a: "Yes. It is frosted when power is off and clear while it is powered."
      },
      {
        q: "How is the surface cleaned?",
        a: "It has a smooth glass surface, so there is no fabric to remove and wash. Ask us about suitable cleaning products for your installation."
      }
    ]
  },
  {
    slug: "applications/hotel-space",
    linkLabel: "Smart Glass for Hotels",
    serviceType: "Hotel and hospitality smart glass installation",
    title: "Smart Glass Solutions for Hotels in Kochi, Kerala",
    description: "Smart glass for hotels in Kochi, Kerala. Switchable glass for guest rooms, bathrooms, spas and banquet spaces, with professional installation by SG Smart Glass.",
    badge: "Hotel Space",
    h1: "Smart Glass for Hotels & Hospitality Spaces",
    intro: "Smart glass for hotels switches from transparent to opaque at the touch of a switch. Guests get privacy on demand, and the room keeps its clean, modern look.",
    image: "/images/applications/hospitality.jpg",
    imageAlt: "Switchable smart glass between a hotel bedroom and bathroom",
    overview: [
      "When clear, the glass lets natural light brighten rooms and common areas. When privacy is required, it turns opaque and gives guests comfort and discretion.",
      "We supply switchable glass for hotels, resorts, serviced apartments and other hospitality properties, from guest rooms to spas and bathrooms, with professional installation in Kochi and across Kerala."
    ],
    photo: { src: "/assets/images/best-pdlc-film-supplier-in-kochi.jpg", alt: "Hotel bathroom glass wall shown clear and frosted", width: 597, height: 501 },
    sections: [
      {
        heading: "Where it is used",
        body: "Smart glass fits many hotel environments.",
        points: [
          "Guest room partitions",
          "Bathroom glass walls and shower enclosures",
          "Spa and wellness areas",
          "Lobbies and reception areas",
          "Restaurants, cafés and private dining rooms",
          "Conference halls and banquet spaces",
          "Luxury suites, villas and resort cottages"
        ]
      },
      {
        heading: "What can be customised",
        body: "Solutions follow the design of the property.",
        points: [
          "Glass size and thickness",
          "Transparency level",
          "Design and framing requirements"
        ]
      },
      {
        heading: "Control options",
        body: "Simple for guests and hotel staff alike.",
        points: [
          "Wall switches and remotes",
          "Room controls and smart panels",
          "Hotel automation systems"
        ]
      }
    ],
    benefits: [
      {
        title: "Guest privacy",
        body: "Guests can switch between openness and privacy in bathrooms, bedrooms and spa areas."
      },
      {
        title: "A memorable stay",
        body: "A premium feature for guests who appreciate modern technology and design."
      },
      {
        title: "Comfort and light",
        body: "Less glare, with daylight still reaching rooms and public spaces."
      },
      {
        title: "Heat and energy",
        body: "SG film is specified for up to 20% solar heat reduction, useful in a warm and humid climate."
      },
      {
        title: "Clean interior design",
        body: "No curtains, blinds or bulky partitions to interrupt the design."
      },
      {
        title: "Easy to operate",
        body: "Works with room controls, switches, remotes or smart panels."
      }
    ],
    projectCategories: [],
    faqs: [
      {
        q: "Is the glass private when the power is off?",
        a: "Yes. It is frosted when power is off and clear while it is powered."
      },
      {
        q: "Does it make the room dark?",
        a: "No. The frosted state scatters light instead of blocking it, so daylight still reaches the room."
      }
    ]
  },
];
