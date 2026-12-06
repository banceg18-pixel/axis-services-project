export type CategorySlug =
  | "e-bike"
  | "mountain-bike"
  | "road-gravel-bike"
  | "trekking"
  | "kids"
  | "accessories"
  | "sale";

export interface SubCategory {
  label: string;
  slug: string;
  icon?: string;
}

export interface NavCategory {
  label: string;
  slug: CategorySlug;
  highlight?: boolean;
  tagline: string;
  subcategories: SubCategory[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandLogo?: string;
  color: string;
  category: CategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  image: string;
  gallery?: string[];
  shortDescription: string;
  description: string;
  itemNo: string;
  inStock: boolean;
  sizes: string[];
  new?: boolean;
}

export interface Brand {
  name: string;
  logo: string;
}

export interface Store {
  name: string;
  street: string;
  zip: string;
  city: string;
  email: string;
}
