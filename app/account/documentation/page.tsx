import type { Metadata } from "next";
import DocumentationMain from "@/components/documentation";

export const metadata: Metadata = {
  title: "Documentation | TownHall Marketplace",
  description:
    "How to purchase a TownHall template or plugin, copy your API key, download the package ZIP, and install and activate it in your TownHall admin — with tutorial videos.",
  alternates: { canonical: "/account/documentation" },
};

export default function AccountDocumentationPage() {
  return <DocumentationMain />;
}
