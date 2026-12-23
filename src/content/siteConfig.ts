const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.sgsmartglass.com").replace(/\/+$/, "");
const canonicalSiteUrl =
  rawSiteUrl === "https://sgsmartglass.com" || rawSiteUrl === "http://sgsmartglass.com"
    ? "https://www.sgsmartglass.com"
    : rawSiteUrl;

export const siteConfig = {
  brandName: "SG Smart Glass",
  legalCompanyName: "Technical Glass and Glazing India Private Limited",
  tagline: "SMART GLASS. SMARTER PRIVACY.",
  description:
    "Discover SG Smart Glass for switchable privacy, powered by PDLC smart film. Explore variants, applications and professional installation.",
  url: canonicalSiteUrl,
  
  // Logos
  logo: {
    primary: "/brand/sg-logo-transparent.png",
    fallback: "/brand/sg-logo.png",
    alt: "SG Smart Glass - Technical Glass and Glazing India Private Limited",
  },

  // Official Company Brochure
  brochure: {
    url: "/Technical%20Glass%20Brochure.pdf",
    filename: "Technical Glass Brochure.pdf",
    title: "Technical Glass and Glazing India Private Limited - Official Brochure",
    size: "28 MB",
  },

  // Contact Information (Primary source: PDF Website Development Brief)
  contact: {
    email: "info@sgsmartglass.com",
    salesEmail: "sales@sgsmartglass.com",
    indiaPrimary: {
      display: "+91 87149 33307",
      tel: "+918714933307",
    },
    additionalIndia: [
      {
        display: "+91 87147 44407",
        tel: "+918714744407",
      },
      {
        display: "+91 87147 99907",
        tel: "+918714799907",
      },
      {
        display: "+91 87149 22207",
        tel: "+918714922207",
      },
    ],
    uae: {
      display: "+971 56 470 7601",
      tel: "+971564707601",
    },
    address: {
      complex: "Palaprassery Juma Masjid Complex, P.O",
      area: "Nedumbassery, Chengamanad",
      city: "Kochi",
      state: "Keralam",
      pincode: "683578",
      full: "Palaprassery Juma Masjid Complex, P.O, Nedumbassery, Chengamanad, Kochi, Keralam 683578",
      googleMapsUrl: "https://maps.app.goo.gl/RxfUyiB2pmea8gDi9",
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=Technical+Glass+and+Glazing+India+Private+Limited,+Chengamanad,+Nedumbassery,+Kochi,+Kerala+683578&travelmode=driving",
      embedQuery:
        "Technical+Glass+and+Glazing+India+Private+Limited,+Chengamanad,+Nedumbassery,+Kochi,+Kerala+683578",
    },
    whatsapp: {
      number: "918714933307",
      url: "https://wa.me/918714933307",
      defaultMessage:
        "Hello SG Smart Glass, I would like to enquire about a smart glass solution for my project.",
    },
  },

  // Official Social Media Profiles
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61561671424066",
    instagram: "https://www.instagram.com/sgsmartglass_official/",
    youtube: "https://www.youtube.com/@sgsmartglass",
    whatsapp: "https://wa.me/918714933307",
  },

  // Shared Google Drive Project Archive
  projectDrive: {
    folderId: "1ueBpyZZSaEQs1oMuxbjrTIf_k93PxQyg",
    url: "https://drive.google.com/drive/folders/1ueBpyZZSaEQs1oMuxbjrTIf_k93PxQyg?usp=sharing",
    embedGridUrl: "https://drive.google.com/embeddedfolderview?id=1ueBpyZZSaEQs1oMuxbjrTIf_k93PxQyg#grid",
    embedListUrl: "https://drive.google.com/embeddedfolderview?id=1ueBpyZZSaEQs1oMuxbjrTIf_k93PxQyg#list",
  },

  // Experience & Positioning
  experience: {
    years: "35+",
    attribution: "Technical Glass and Glazing India Private Limited / Group Industry Expertise",
    leadTerm: "Smart Glass",
    underlyingTech: "PDLC Smart Film",
    scopeNotice:
      "SG Smart Glass prepares and customises PDLC film to confirmed measurements and coordinates installation. Base-glass selection is handled by the client or appointed glass supplier.",
  },
} as const;

export type SiteConfig = typeof siteConfig;
