export interface Product {
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  images: string[];
  inStock: boolean;
  category: "tote" | "keychain" | "shirt" | "other";
}
