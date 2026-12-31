/*
 * Pages of the previous PHP website, mapped to the page that now answers the same search.
 * The misspellings ("suppiler", "flim") are real: Google indexed the old pages under exactly these addresses.
 * Add a line only for an address known to have existed. Unknown addresses must keep returning 404.
 */
export const legacyRedirects: Record<string, string> = {
  // Projects page: "Smart glass supplier Kochi, Kerala, India"
  "/best-opaque-glass-suppiler-in-kochi.php": "/projects",
  // Products page, which introduced the four application pages below
  "/best-switchable-glass-suppiler-in-kochi.php": "/switchable-glass-kochi",
  "/best-switchable-glass-supplier-in-kochi.php": "/switchable-glass-kochi",
  // Benefits page: "PDLC switchable glass in Kochi, Kerala, India"
  "/best-pdlc-flim-suppiler-in-kochi.php": "/pdlc-smart-film-kochi",
  // About page, indexed for "Automation Privacy Glass Supplier in Kochi, Kerala, India"
  "/best-smart-flim-suppiler-in-kochi.php": "/privacy-smart-glass-kerala",
  "/products/commercial-office-space.php": "/applications/commercial-office-space",
  "/products/residential-space.php": "/applications/residential-space",
  "/products/medical-space.php": "/applications/medical-space",
  "/products/hotel-space.php": "/applications/hotel-space",
  "/contact.php": "/contact",
  "/index.php": "/",
  // Left as 404 on purpose: /blog (its articles are not recovered; a cached redirect would block restoring it)
  // and /service-details.php (an unused demo page of the old theme).
};
