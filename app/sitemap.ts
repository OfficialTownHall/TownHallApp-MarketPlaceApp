import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";

// Public, indexable pages only: home, shop (all 30 vertical/type variants),
// every product, seller, login, register and documentation. Cart, checkout,
// account, admin and password pages are noindex and stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  const verticals = [...new Map(products.map((p) => [p.vertical, p.vertical_name])).keys()];
  const shopPaths = [
    "/shop",
    "/shop?type=Template",
    "/shop?type=Plugin",
    ...verticals.flatMap((v) => [
      `/shop?vertical=${v}`,
      `/shop?vertical=${v}&type=Template`,
      `/shop?vertical=${v}&type=Plugin`,
    ]),
  ];
  const paths = [
    "/",
    ...shopPaths,
    ...products.map((p) => `/products/${p.slug}`),
    "/seller",
    "/login",
    "/register",
    "/documentation",
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
