import productsJson from "./products.json";
import detailsJson from "./product-details.json";

export interface Product {
  slug: string;
  name: string;
  type: "Template" | "Plugin";
  price: number;
  rating: number;
  reviews: number;
  tagline: string;
  features: string[];
  vertical: string;
  vertical_name: string;
  primary: string;
  accent: string;
  author: string;
  version: string;
  sales: number;
  updated: string;
  badge: string;
  img: string;
  /** Admin-uploaded featured video URL/path; overrides the default explainer. */
  featuredVideo?: string;
  /** Optional poster for the featured video; defaults to the featured image. */
  featuredVideoPoster?: string;
  /** True when the listed reviews are temporary sample reviews, not customer reviews. */
  sampleReviews?: boolean;
}

export interface Review {
  name: string;
  role: string;
  initials: string;
  title?: string;
  date?: string;
  rating: number;
  stars: string;
  text: string;
  meta: string;
  sample?: boolean;
  temporary?: boolean;
}

export interface ProductDetails {
  listPrice: number;
  savePct: number;
  reviews: Review[];
  related: string[];
}

export const products = productsJson as Product[];
export const productDetails = detailsJson as Record<string, ProductDetails>;

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
