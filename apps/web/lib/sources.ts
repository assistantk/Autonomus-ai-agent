/** PRD §8.3 — core domains shown on the marketing landing page. */

export type SourceDomain = {
  id: string;
  label: string;
  description: string;
  primary: string;
  secondary: string;
  /** Tailwind text color for accents on landing cards */
  accent: string;
  /** Tailwind bg with opacity for card glow */
  glow: string;
};

export const CORE_SOURCE_DOMAINS: SourceDomain[] = [
  {
    id: "marketplace",
    label: "Marketplace",
    description: "Compare options and open product links",
    primary: "Amazon",
    secondary: "eBay",
    accent: "text-amber-400",
    glow: "bg-amber-500/10",
  },
  {
    id: "electronics",
    label: "Electronics",
    description: "Laptops, phones, components",
    primary: "Best Buy",
    secondary: "Newegg",
    accent: "text-sky-400",
    glow: "bg-sky-500/10",
  },
  {
    id: "fashion",
    label: "Fashion",
    description: "Apparel and style search",
    primary: "Nike",
    secondary: "ASOS",
    accent: "text-rose-400",
    glow: "bg-rose-500/10",
  },
  {
    id: "news",
    label: "News",
    description: "Headlines and article links",
    primary: "BBC News",
    secondary: "Reuters",
    accent: "text-orange-400",
    glow: "bg-orange-500/10",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    description: "Reference summaries and links",
    primary: "Wikipedia",
    secondary: "Britannica",
    accent: "text-violet-400",
    glow: "bg-violet-500/10",
  },
];

export const EXTENDED_SOURCE_HINT =
  "Travel, entertainment, and expert review sites are also on the allowlist.";
