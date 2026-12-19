"use client";
import { useEffect, useState } from "react";
import { Activity, AlertCircle, Check, Eye, EyeOff, Globe, Info, Loader2, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, PrefixInput } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";
import { CopyButton } from "@/components/ui/CopyButton";
import { getMetaTracking, saveMetaTracking, sendMetaTestEvent } from "@/lib/actions/integrations.actions";
import { getSteadfastConfig, saveSteadfastConfig } from "@/lib/actions/courier.actions";
import { API_URL } from "@/lib/config";
import { ApiError } from "@/lib/core/apiClient";
import { cn } from "@/lib/utils";
const COURIERS = [
    {
        id: "steadfast",
        name: "Steadfast Courier",
        tagline: "1-click COD parcel creation, balance check & live consignment tracking.",
        popular: true,
        defaultStatus: "not_connected",
        fields: [
            { key: "apiKey", label: "API Key", placeholder: "sf_live_xxxxxxxxxxxxxxxx" },
            { key: "secretKey", label: "Secret Key", placeholder: "Enter Steadfast secret key", secret: true },
            { key: "baseUrl", label: "API Base URL", placeholder: "https://portal.packzy.com/api/v1" },
        ],
    },
    {
        id: "pathao",
        name: "Pathao Courier",
        tagline: "Nationwide parcel pickup & automated zone/area mapping.",
        popular: true,
        defaultStatus: "not_connected",
        fields: [
            { key: "clientId", label: "Client ID", placeholder: "Pathao merchant client ID" },
            { key: "clientSecret", label: "Client Secret", placeholder: "Enter client secret", secret: true },
            { key: "username", label: "Merchant Email / Username", placeholder: "merchant@brand.com" },
            { key: "storeId", label: "Default Store ID", placeholder: "e.g. 142890" },
        ],
    },
    {
        id: "redx",
        name: "RedX Delivery",
        tagline: "Fast inside-Dhaka & district delivery with webhook status sync.",
        defaultStatus: "not_connected",
        fields: [
            { key: "accessToken", label: "API Access Token", placeholder: "Bearer token from RedX portal", secret: true },
            { key: "pickupStore", label: "Pickup Store ID", placeholder: "e.g. store_dhaka_01" },
        ],
    },
    {
        id: "paperfly",
        name: "Paperfly",
        tagline: "Doorstep COD coverage across all 64 districts of Bangladesh.",
        defaultStatus: "not_connected",
        fields: [
            { key: "username", label: "Merchant Username", placeholder: "Paperfly username" },
            { key: "password", label: "Merchant Password", placeholder: "Enter password", secret: true },
            { key: "apiKey", label: "Paperfly API Key", placeholder: "Enter API key", secret: true },
        ],
    },
    {
        id: "ecourier",
        name: "eCourier",
        tagline: "Same-day & next-day express parcel booking via REST API.",
        defaultStatus: "not_connected",
        fields: [
            { key: "userId", label: "User ID", placeholder: "eCourier User ID" },
            { key: "apiKey", label: "API Key", placeholder: "Enter API key" },
            { key: "apiSecret", label: "API Secret", placeholder: "Enter API secret", secret: true },
        ],
    },
    {
        id: "sundarban",
        name: "Sundarban Courier",
        tagline: "Branch-to-branch & home COD booking for nationwide parcels.",
        defaultStatus: "not_connected",
        fields: [
            { key: "merchantCode", label: "Merchant Code", placeholder: "e.g. SCS-10421" },
            { key: "apiToken", label: "API Token", placeholder: "Enter merchant API token", secret: true },
        ],
    },
];
export default function IntegrationsPage() {
    const [tab, setTab] = useState("tracking");
    const [notice, setNotice] = useState(null);
    const [error, setError] = useState(null);
    // Facebook Server-Side Tracking (Meta Pixel + CAPI) live state
    const [pixelId, setPixelId] = useState("");
    const [capiToken, setCapiToken] = useState("");
    const [showCapiToken, setShowCapiToken] = useState(false);
    const [testEventCode, setTestEventCode] = useState("");
    const [events, setEvents] = useState({
        pageView: true,
        viewContent: true,
        initiateCheckout: true,
        purchase: true,
    });
    const [deduplication, setDeduplication] = useState(true);
    const [metaConnected, setMetaConnected] = useState(false);
    const [savingMeta, setSavingMeta] = useState(false);
    const [testingMeta, setTestingMeta] = useState(false);

    useEffect(() => {
        let mounted = true;
        getMetaTracking()
            .then((data) => {
                if (!mounted) return;
                setPixelId(data.pixelId || "");
                setCapiToken(data.capiAccessToken || "");
                setTestEventCode(data.testEventCode || "");
                if (data.events) setEvents(data.events);
                setDeduplication(data.deduplication !== false);
                setMetaConnected(Boolean(data.connected));
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, []);
    // Courier UI state
    const [activeCourierId, setActiveCourierId] = useState("steadfast");
    const [courierValues, setCourierValues] = useState({
        steadfast: { baseUrl: "https://portal.packzy.com/api/v1" },
    });
    const [autoSendConfirmed, setAutoSendConfirmed] = useState(false);
    const [steadfastConnected, setSteadfastConnected] = useState(false);
    const [savingCourier, setSavingCourier] = useState(false);

    useEffect(() => {
        let mounted = true;
        getSteadfastConfig()
            .then((cfg) => {
                if (!mounted) return;
                setCourierValues((prev) => ({
                    ...prev,
                    steadfast: {
                        apiKey: cfg.apiKey || "",
                        secretKey: cfg.secretKey || "",
                        baseUrl: cfg.baseUrl || "https://portal.packzy.com/api/v1",
                    },
                }));
                setAutoSendConfirmed(Boolean(cfg.autoSendConfirmed));
                setSteadfastConnected(Boolean(cfg.connected));
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, []);
    // Custom Domain UI state
    const [customDomain, setCustomDomain] = useState("shop.madhubari.com");
    const [domainSaved, setDomainSaved] = useState(false);
    const activeCourier = COURIERS.find((c) => c.id === activeCourierId) ?? COURIERS[0];
    function showStubNotice(message) {
        setError(null);
        setNotice(message);
    }
    async function handleSaveFacebook(event) {
        event.preventDefault();
        setError(null);
        setNotice(null);
        setSavingMeta(true);
        try {
            const saved = await saveMetaTracking({
                pixelId: pixelId.trim(),
                capiAccessToken: capiToken.trim(),
                testEventCode: testEventCode.trim(),
                events,
                deduplication,
            });
            setMetaConnected(Boolean(saved.connected));
            setNotice(
                saved.connected
                    ? "Facebook Pixel & Conversions API settings saved and active on your landing pages."
                    : "Facebook tracking settings saved (Pixel ID is empty — tracking paused).",
            );
        }
        catch (err) {
            setError(err instanceof ApiError ? err.message : "Failed to save Facebook tracking settings.");
        }
        finally {
            setSavingMeta(false);
        }
    }
    async function handleSendTestEvent() {
        setError(null);
        setNotice(null);
        setTestingMeta(true);
        try {
            const result = await sendMetaTestEvent();
            setNotice(
                `Meta CAPI test PageView sent (${result.eventsReceived} event received · id ${result.eventId})${result.usedTestCode ? " — check Meta Events Manager → Test Events." : "."}`,
            );
        }
        catch (err) {
            setError(err instanceof ApiError ? err.message : "Failed to send Meta test event.");
        }
        finally {
            setTestingMeta(false);
        }
    }
    async function handleSaveCourier(event) {
        event.preventDefault();
        if (activeCourier.id !== "steadfast") {
            showStubNotice(`${activeCourier.name} credentials are UI-only for now — Steadfast is live and ready.`);
            return;
        }
        setError(null);
        setNotice(null);
        setSavingCourier(true);
        try {
            const saved = await saveSteadfastConfig({
                credentials: courierValues.steadfast,
                autoSendConfirmed,
            });
            setSteadfastConnected(Boolean(saved.connected));
            setNotice(
                saved.connected
                    ? "Steadfast API credentials saved! You can now dispatch and sync parcels from Dashboard → Orders."
                    : "Steadfast settings saved (enter both API Key & Secret Key to activate).",
            );
        }
        catch (err) {
            setError(err instanceof ApiError ? err.message : "Failed to save Steadfast settings.");
        }
        finally {
            setSavingCourier(false);
        }
    }
    function handleSaveDomain(event) {
        event.preventDefault();
        // TODO: POST /api/v1/client/domains
        setDomainSaved(true);
        showStubNotice(`Custom domain "${customDomain || "your-domain.com"}" saved as UI preview — DNS verification not connected yet.`);
    }
    function updateCourierField(courierId, key, value) {
        setCourierValues((prev) => ({
            ...prev,
            [courierId]: {
                ...(prev[courierId] ?? {}),
                [key]: value,
            },
        }));
    }
    return (<>
      <TopBar crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Integrations" }]}/>

      <PageContainer>
        <PageHeader title="Integrations" description="Connect Facebook Server-Side Tracking, Bangladesh courier APIs, and your custom domain." actions={metaConnected ? <Badge tone="emerald">Meta Pixel Active</Badge> : null}/>

        {error ? (<div role="alert" className="mt-5 flex items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" strokeWidth={1.75}/>
              {error}
            </span>
            <button type="button" onClick={() => setError(null)} className="shrink-0 text-xs font-medium hover:underline">
              Dismiss
            </button>
          </div>) : null}

        {notice ? (<div role="status" className="mt-5 flex items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <Info className="size-4 shrink-0 text-emerald-700" strokeWidth={1.75}/>
              {notice}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="shrink-0 text-xs font-medium text-emerald-900 underline-offset-4 hover:underline">
              Dismiss
            </button>
          </div>) : null}

        {/* Category switcher */}
        <div className="mt-6 overflow-x-auto pb-1">
          <SegmentedControl value={tab} onChange={setTab} ariaLabel="Integration categories" options={[
            {
                value: "tracking",
                label: (<span className="inline-flex items-center gap-1.5">
                    <Activity className="size-3.5" strokeWidth={1.75}/>
                    Facebook Server-Side Tracking
                  </span>),
            },
            {
                value: "courier",
                label: (<span className="inline-flex items-center gap-1.5">
                    <Truck className="size-3.5" strokeWidth={1.75}/>
                    Courier &amp; Delivery
                  </span>),
                count: COURIERS.length,
            },
            {
                value: "domain",
                label: (<span className="inline-flex items-center gap-1.5">
                    <Globe className="size-3.5" strokeWidth={1.75}/>
                    Custom Domain
                  </span>),
            },
        ]}/>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: Facebook Server-Side Tracking (Meta Pixel + CAPI)           */}
        {/* ------------------------------------------------------------------ */}
        {tab === "tracking" ? (<form onSubmit={handleSaveFacebook} className="mt-6 space-y-6">
            <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div>
                <h2 className="text-sm font-semibold text-ink">Meta Pixel &amp; Conversions API</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                  Send browser Pixel events together with server-side CAPI events to improve Event Match Quality and
                  bypass ad-blocker / iOS tracking loss.
                </p>
                <div className="mt-4 rounded-md border border-line bg-surface p-3.5 text-xs text-stone-text">
                  <p className="font-medium text-ink">Where to find these</p>
                  <p className="mt-1 leading-relaxed">
                    Open Meta Events Manager → Data Sources → Settings → Generate Access Token under Conversions API.
                  </p>
                </div>
              </div>

              <Card>
                <CardHeader title="Facebook Server-Side Configuration" description="Applied across your active COD landing pages" action={metaConnected ? <Badge tone="emerald">Connected</Badge> : <Badge tone="stone">Not Connected</Badge>}/>
                <div className="space-y-5 p-5 sm:p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Meta Pixel / Dataset ID" htmlFor="fb-pixel-id" hint="15–16 digit Dataset ID from Meta Events Manager.">
                      <Input id="fb-pixel-id" value={pixelId} onChange={(e) => setPixelId(e.target.value)} placeholder="e.g. 102938475612345" className="tabular-nums"/>
                    </Field>
                    <Field label="Test Event Code (Optional)" htmlFor="fb-test-code" hint="Use during setup to inspect events in Test Events tab.">
                      <Input id="fb-test-code" value={testEventCode} onChange={(e) => setTestEventCode(e.target.value)} placeholder="e.g. TEST48291"/>
                    </Field>
                  </div>

                  <Field label="Conversions API (CAPI) Access Token" htmlFor="fb-capi-token" hint="Stored encrypted on the server and never exposed to the browser.">
                    <div className="relative">
                      <Input id="fb-capi-token" type={showCapiToken ? "text" : "password"} value={capiToken} onChange={(e) => setCapiToken(e.target.value)} placeholder="EAAxxxxxxxxxxxxxxxxxxxxxxxx..." className="pr-10 font-mono text-xs"/>
                      <button type="button" onClick={() => setShowCapiToken((v) => !v)} aria-label={showCapiToken ? "Hide access token" : "Show access token"} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-ink">
                        {showCapiToken ? (<EyeOff className="size-4" strokeWidth={1.75}/>) : (<Eye className="size-4" strokeWidth={1.75}/>)}
                      </button>
                    </div>
                  </Field>

                  {/* Tracked events */}
                  <div className="border-t border-line pt-5">
                    <p className="text-xs font-semibold tracking-[0.05em] text-muted uppercase">
                      Server-Side Events
                    </p>
                    <div className="mt-3 divide-y divide-line rounded-md border border-line">
                      {[
                {
                    key: "pageView",
                    title: "PageView",
                    desc: "Fired when a visitor loads any /p/[slug] landing page.",
                },
                {
                    key: "viewContent",
                    title: "ViewContent",
                    desc: "Sends product name, content_id, and offer price in BDT.",
                },
                {
                    key: "initiateCheckout",
                    title: "InitiateCheckout",
                    desc: "Triggered when a customer starts filling the COD order form.",
                },
                {
                    key: "purchase",
                    title: "Purchase (COD Submit)",
                    desc: "Sends hashed phone, name, city, and order total with event_id.",
                },
            ].map((item) => (<div key={item.key} className="flex items-center justify-between gap-4 px-4 py-3">
                          <div>
                            <p className="text-[13px] font-medium text-ink">{item.title}</p>
                            <p className="text-xs text-stone-text">{item.desc}</p>
                          </div>
                          <Switch checked={events[item.key]} onChange={(checked) => setEvents((prev) => ({ ...prev, [item.key]: checked }))} label={`Toggle ${item.title}`}/>
                        </div>))}
                    </div>
                  </div>

                  {/* Deduplication toggle */}
                  <div className="flex items-center justify-between gap-4 rounded-md border border-line bg-[#FAF9F7] px-4 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-ink">Browser + Server Event Deduplication</p>
                      <p className="text-xs text-stone-text">
                        Matches browser Pixel and CAPI events with a shared <code className="text-ink">event_id</code>{" "}
                        to prevent double counting.
                      </p>
                    </div>
                    <Switch checked={deduplication} onChange={setDeduplication} label="Toggle event deduplication"/>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                    <Button variant="secondary" disabled={testingMeta || savingMeta} onClick={handleSendTestEvent}>
                      {testingMeta ? <Loader2 className="size-4 animate-spin"/> : null}
                      {testingMeta ? "Sending..." : "Send Test Event"}
                    </Button>
                    <Button type="submit" variant="brand" disabled={savingMeta || testingMeta}>
                      {savingMeta ? <Loader2 className="size-4 animate-spin"/> : null}
                      {savingMeta ? "Saving..." : "Save Tracking Settings"}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </form>) : null}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: Courier & Delivery Platforms                                */}
        {/* ------------------------------------------------------------------ */}
        {tab === "courier" ? (<div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
            {/* Platform list */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">
                Delivery Platforms
              </p>
              {COURIERS.map((courier) => {
                const selected = courier.id === activeCourierId;
                return (<button key={courier.id} type="button" onClick={() => setActiveCourierId(courier.id)} className={cn("flex w-full flex-col rounded-lg border p-3.5 text-left transition-[border-color,background-color] duration-150", selected
                        ? "border-brand bg-surface shadow-micro ring-1 ring-brand/15"
                        : "border-line bg-surface hover:border-zinc-300")}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{courier.name}</span>
                      {courier.popular ? (<Badge tone="emerald" dot={false}>
                          Popular
                        </Badge>) : (<Badge tone="stone" dot={false}>
                          API
                        </Badge>)}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-stone-text">{courier.tagline}</p>
                  </button>);
            })}
            </div>

            {/* Active courier config card */}
            <form onSubmit={handleSaveCourier}>
              <Card>
                <CardHeader title={activeCourier.name} description={activeCourier.tagline} action={activeCourier.id === "steadfast" && steadfastConnected ? <Badge tone="emerald">Connected</Badge> : <Badge tone="stone">Not Connected</Badge>}/>
                <div className="space-y-5 p-5 sm:p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {activeCourier.fields.map((field) => (<Field key={field.key} label={field.label} htmlFor={`${activeCourier.id}-${field.key}`} className={activeCourier.fields.length === 3 && field.key === "baseUrl" ? "sm:col-span-2" : undefined}>
                        <Input id={`${activeCourier.id}-${field.key}`} type={field.secret ? "password" : "text"} placeholder={field.placeholder} value={courierValues[activeCourier.id]?.[field.key] ?? ""} onChange={(e) => updateCourierField(activeCourier.id, field.key, e.target.value)}/>
                      </Field>))}
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-md border border-line bg-[#FAF9F7] px-4 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-ink">Auto-book parcel when order is Confirmed</p>
                      <p className="text-xs text-stone-text">
                        Automatically sends confirmed COD orders to {activeCourier.name} and stores the tracking code.
                      </p>
                    </div>
                    <Switch checked={autoSendConfirmed} onChange={setAutoSendConfirmed} label="Auto-book parcel on confirm"/>
                  </div>

                  {activeCourier.id === "steadfast" ? (
                    <div className="rounded-md border border-line bg-[#FAF9F7] p-3.5">
                      <p className="text-xs font-semibold text-ink">Steadfast Delivery Status Webhook URL</p>
                      <p className="mt-0.5 text-xs text-stone-text">
                        Paste this URL in your Steadfast portal to automatically mark orders as Delivered, Cancelled, or Returned in real time.
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-line bg-surface py-1 pr-1 pl-2.5">
                        <span className="truncate font-mono text-xs text-ink">
                          {`${API_URL}/api/v1/public/webhooks/steadfast`}
                        </span>
                        <CopyButton value={`${API_URL}/api/v1/public/webhooks/steadfast`} label="Copy Steadfast Webhook URL" />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <p className="text-xs text-muted">
                      {activeCourier.id === "steadfast"
                        ? "Saved per workspace on your Express server."
                        : "Credentials will be connected when this courier is enabled."}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button type="submit" variant="brand" disabled={savingCourier}>
                        {savingCourier ? <Loader2 className="size-4 animate-spin"/> : null}
                        {savingCourier ? "Saving..." : `Save ${activeCourier.name.split(" ")[0]}`}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </form>
          </div>) : null}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: Custom Domain                                               */}
        {/* ------------------------------------------------------------------ */}
        {tab === "domain" ? (<div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            <div>
              <h2 className="text-sm font-semibold text-ink">Custom Brand Domain</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-text">
                Serve your COD landing pages from your own domain or subdomain (for example{" "}
                <span className="font-medium text-ink">shop.yourbrand.com</span>) with automatic SSL.
              </p>
              <div className="mt-4 space-y-2 rounded-md border border-line bg-surface p-3.5 text-xs text-stone-text">
                <p className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <ShieldCheck className="size-3.5 text-brand" strokeWidth={1.75}/>
                  Automatic HTTPS
                </p>
                <p className="leading-relaxed">
                  SSL certificates are provisioned automatically after DNS records propagate (usually 5–15 minutes).
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <form onSubmit={handleSaveDomain}>
                <Card>
                  <CardHeader title="Connect a Domain" description="Point a subdomain or root domain to your landing pages" action={<Badge tone={domainSaved ? "amber" : "stone"}>
                        {domainSaved ? "Pending DNS" : "Not Connected"}
                      </Badge>}/>
                  <div className="space-y-4 p-5 sm:p-6">
                    <Field label="Domain or Subdomain" htmlFor="custom-domain-input" hint="Enter without https:// — e.g. shop.yourbrand.com or offers.yourbrand.com">
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <PrefixInput id="custom-domain-input" prefix="https://" value={customDomain} onChange={(e) => setCustomDomain(e.target.value.replace(/^https?:\/\//i, ""))} placeholder="shop.yourbrand.com" className="flex-1"/>
                        <Button type="submit" variant="brand" className="h-10 shrink-0">
                          Connect Domain
                        </Button>
                      </div>
                    </Field>
                  </div>
                </Card>
              </form>

              {/* DNS Records Card */}
              <Card className="overflow-hidden">
                <CardHeader title="DNS Configuration" description="Add these two records at your DNS provider (Cloudflare, Namecheap, GoDaddy, etc.)" action={<Button variant="secondary" size="sm" onClick={() => showStubNotice("DNS verification is a UI stub — backend domain checker will be added later.")}>
                      <RefreshCw className="size-3.5 text-stone-text" strokeWidth={1.75}/>
                      Verify DNS
                    </Button>}/>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left font-body text-[13px]">
                    <thead className="border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                      <tr>
                        <th className="px-4 py-2.5">Type</th>
                        <th className="px-4 py-2.5">Name / Host</th>
                        <th className="px-4 py-2.5">Value / Target</th>
                        <th className="px-4 py-2.5 text-right">Copy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      <tr>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">CNAME</td>
                        <td className="px-4 py-3 font-mono text-xs text-stone-text">
                          {customDomain.split(".")[0] || "shop"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-ink">cname.pageflow.app</td>
                        <td className="px-4 py-3 text-right">
                          <CopyButton value="cname.pageflow.app" label="Copy CNAME target"/>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">TXT</td>
                        <td className="px-4 py-3 font-mono text-xs text-stone-text">_pageflow-verify</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink">pf-verify=demo-8f3a91c2</td>
                        <td className="px-4 py-3 text-right">
                          <CopyButton value="pf-verify=demo-8f3a91c2" label="Copy TXT record"/>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Status checklist */}
                <div className="grid gap-3 border-t border-line bg-[#FAF9F7] p-4 sm:grid-cols-3">
                  {[
                { label: "DNS Propagation", status: domainSaved ? "Pending" : "Waiting" },
                { label: "SSL Certificate", status: "Auto HTTPS" },
                { label: "Page Routing", status: "Ready after DNS" },
            ].map((step) => (<div key={step.label} className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                        <Check className="size-3.5 text-muted" strokeWidth={1.75}/>
                        {step.label}
                      </span>
                      <span className="text-muted">{step.status}</span>
                    </div>))}
                </div>
              </Card>
            </div>
          </div>) : null}
      </PageContainer>
    </>);
}
