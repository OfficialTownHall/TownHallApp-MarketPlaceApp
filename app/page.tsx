import HomeMain from "@/components/pages/HomeMain";
import { VideoModal } from "@/components/chrome";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalog();
  return (
    <>
      <HomeMain products={catalog.products} />
      <VideoModal />
    </>
  );
}
