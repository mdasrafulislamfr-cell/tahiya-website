// Frontend product helpers. Real product data is now served by /api/products.
export const CATEGORIES = [
  { id: "all", label: "All Toys" },
  { id: "educational", label: "Educational" },
  { id: "puzzle", label: "Puzzle Games" },
  { id: "baby", label: "Baby Toys" },
  { id: "stem", label: "STEM Learning" },
];

export const formatBDT = (n) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
