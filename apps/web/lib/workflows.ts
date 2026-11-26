export type WorkflowTool = {
  id: string;
  label: string;
  description: string;
  example_prompt: string;
  start_url: string;
  sources: string[];
};

export type WorkflowListResponse = {
  tools: WorkflowTool[];
};

/** Default when API list is unavailable (offline dev). */
export const FALLBACK_WORKFLOWS: WorkflowTool[] = [
  {
    id: "knowledge",
    label: "Articles & books",
    description: "Wikipedia, Britannica — references and reading lists.",
    example_prompt: "List well-known books about the JavaScript programming language.",
    start_url: "https://en.wikipedia.org/wiki/Main_Page",
    sources: ["Wikipedia", "Britannica"],
  },
  {
    id: "marketplace",
    label: "Products",
    description: "Amazon, eBay — compare and link, no checkout.",
    example_prompt: "Find wireless headphones under $150 with good reviews.",
    start_url: "https://www.amazon.com/",
    sources: ["Amazon", "eBay"],
  },
  {
    id: "news",
    label: "News",
    description: "BBC, Reuters — headlines and article links.",
    example_prompt: "Summarize top technology news today.",
    start_url: "https://www.bbc.com/news",
    sources: ["BBC News", "Reuters"],
  },
  {
    id: "electronics",
    label: "Electronics",
    description: "Best Buy, Newegg — specs and product links.",
    example_prompt: "Find 16-inch laptops with 32GB RAM under $2000.",
    start_url: "https://www.bestbuy.com/",
    sources: ["Best Buy", "Newegg"],
  },
  {
    id: "fashion",
    label: "Fashion & apparel",
    description: "Nike, ASOS — clothing and shoe search.",
    example_prompt: "Find men's running shoes in size 10 under $120.",
    start_url: "https://www.nike.com/",
    sources: ["Nike", "ASOS"],
  },
  {
    id: "travel",
    label: "Travel (info only)",
    description: "Google Flights, Booking.com — travel research, no booking.",
    example_prompt: "Find round-trip flight options from NYC to London next month.",
    start_url: "https://www.google.com/travel/flights",
    sources: ["Google Flights", "Booking.com"],
  },
  {
    id: "entertainment",
    label: "Movies & shows",
    description: "Rotten Tomatoes — ratings, cast notes, and links.",
    example_prompt: "Find highly rated sci-fi series from the last five years.",
    start_url: "https://www.rottentomatoes.com/",
    sources: ["Rotten Tomatoes"],
  },
  {
    id: "reviews",
    label: "Expert reviews",
    description: "Wirecutter, RTINGS — buying guides and review roundups.",
    example_prompt: "Best noise-cancelling headphones according to expert reviews.",
    start_url: "https://www.nytimes.com/wirecutter/",
    sources: ["Wirecutter", "RTINGS"],
  },
];
