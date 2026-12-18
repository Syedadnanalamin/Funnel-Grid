import { notFound } from "next/navigation";
import { getPageById } from "@/lib/actions/pages.actions";
import { MOCK_PAGES } from "@/lib/mockData";
import { PageSettingsForm } from "./PageSettingsForm";

export async function generateStaticParams() {
  return MOCK_PAGES.map((page) => ({ id: page.id }));
}

export default async function PageSettingsRoute({ params }: PageProps<"/dashboard/pages/[id]/settings">) {
  const { id } = await params;
  const page = await getPageById(id);
  if (!page) notFound();

  return <PageSettingsForm page={page} />;
}
