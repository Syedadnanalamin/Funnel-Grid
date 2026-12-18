import { Suspense } from "react";
import { PageSettingsForm } from "./PageSettingsForm";

async function SettingsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PageSettingsForm pageId={id} />;
}

export default function PageSettingsRoute({ params }: PageProps<"/dashboard/pages/[id]/settings">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Loading settings...</div>}>
      <SettingsContent params={params} />
    </Suspense>
  );
}
