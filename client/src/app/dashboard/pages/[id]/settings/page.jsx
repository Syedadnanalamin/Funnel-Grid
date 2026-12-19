import { Suspense } from "react";
import { PageSettingsForm } from "./PageSettingsForm";
async function SettingsContent({ params }) {
    const { id } = await params;
    return <PageSettingsForm pageId={id}/>;
}
export default function PageSettingsRoute({ params }) {
    return (<Suspense fallback={<div className="p-8 text-sm text-muted">Loading settings...</div>}>
      <SettingsContent params={params}/>
    </Suspense>);
}
