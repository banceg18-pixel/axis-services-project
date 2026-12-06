import ShopHero from "@/sections/shop/ShopHero";
import { products } from "@/data/products";

export default function ShopPage() {
  return (
    <main>
      <ShopHero active="all" products={products} />
    </main>
  );
}
