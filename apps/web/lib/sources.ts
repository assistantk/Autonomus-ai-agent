/** PRD §8.3 — core domains shown on the marketing landing page. */

export type SourceDomain = {
  id: string;
  label: string;
  description: string;
  primary: string;
  secondary: string;
};

export const CORE_SOURCE_DOMAINS: SourceDomain[] = [
  {
    id: "marketplace",
    label: "Marketplace",
    description: "Compare options and open product links",
    primary: "Amazon",
    secondary: "eBay",
  },
  {
    id: "electronics",
    label: "Electronics",
    description: "Laptops, phones, components",
    primary: "Best Buy",
    secondary: "Newegg",
  },
  {
    id: "fashion",
    label: "Fashion",
    description: "Apparel and style search",
    primary: "Nike",
    secondary: "ASOS",
  },
  {
    id: "news",
    label: "News",
    description: "Headlines and article links",
    primary: "BBC News",
    secondary: "Reuters",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    description: "Reference summaries and links",
    primary: "Wikipedia",
    secondary: "Britannica",
  },
];

export const EXTENDED_SOURCE_HINT =
  "Travel, entertainment, and expert review sites are also on the allowlist.";
