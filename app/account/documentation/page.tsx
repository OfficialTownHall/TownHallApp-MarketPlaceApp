import type { Metadata } from "next";
import DocumentationMain from "@/components/documentation";

export const metadata: Metadata = {
  title: "Documentation | TownHall Marketplace",
  description:
    "Buy TownHall premium templates and plugins, copy your API key, download the package ZIP, and install and activate it in your TownHall admin — guides and tutorial videos for buyers, installers, sellers and Marketplace admins.",
  alternates: { canonical: "/account/documentation" },
};

export default function AccountDocumentationPage() {
  return <DocumentationMain />;
}
