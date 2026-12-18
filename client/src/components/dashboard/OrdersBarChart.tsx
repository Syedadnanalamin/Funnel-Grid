import type { DailyOrderStat } from "@/types/order";
import { Card, CardHeader } from "@/components/ui/Card";

export function OrdersBarChart({ data }: { data: DailyOrderStat[] }) {
  const max = Math.max(...data.map((d) => d.orders), 1);
  const totalOrders = data.reduce((sum, d) => sum + d.orders, 0);
  const totalConfirmed = data.reduce((sum, d) => sum + d.confirmed, 0);

  return (
    <Card>
      <CardHeader
        title="Orders — Last 7 days"
        description={`${totalOrders} total orders · ${totalConfirmed} confirmed`}
        action={
          <div className="flex items-center gap-4 text-xs text-stone-text">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-[2px] bg-recessed ring-1 ring-line-strong" />
              Total
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-[2px] bg-brand" />
              Confirmed
            </span>
          </div>
        }
      />
      <div className="p-5">
        <div className="grid h-48 grid-cols-7 items-end gap-3 border-b border-line pb-3">
          {data.map((item) => {
            const totalHeight = Math.max(8, Math.round((item.orders / max) * 100));
            const confirmedHeight = Math.round((item.confirmed / item.orders) * 100);
            return (
              <div key={item.date} className="group flex h-full flex-col items-center justify-end gap-2">
                <span className="text-[11px] font-medium text-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100 tabular-nums">
                  {item.confirmed}/{item.orders}
                </span>
                <div
                  className="relative flex w-full max-w-[36px] items-end overflow-hidden rounded-t-[4px] border border-line bg-recessed transition-colors duration-150 group-hover:border-zinc-300"
                  style={{ height: `${totalHeight}%` }}
                  title={`${item.date}: ${item.orders} orders (${item.confirmed} confirmed)`}
                >
                  <div
                    className="w-full rounded-t-[3px] bg-brand transition-colors duration-150 group-hover:bg-brand-hover"
                    style={{ height: `${confirmedHeight}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2.5 grid grid-cols-7 gap-3 text-center">
          {data.map((item) => (
            <div key={item.date}>
              <p className="text-xs font-medium text-ink">{item.day}</p>
              <p className="text-[11px] text-muted tabular-nums">{item.date}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
