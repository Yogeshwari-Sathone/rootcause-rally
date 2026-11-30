import { createFileRoute } from "@tanstack/react-router";
import { clusterCount, useGrievances } from "../lib/grievances";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin AI Intelligence — RootCause AI" },
      { name: "description", content: "Executive dashboard of recurring grievance clusters, AI root causes and preventive action plans." },
      { property: "og:title", content: "Admin AI Intelligence — RootCause AI" },
      { property: "og:description", content: "Recurring complaint clusters with AI root causes and preventive fixes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { grievances, clusters, resolve } = useGrievances();
  const rows = clusters.map((c) => ({ c, count: clusterCount(c, grievances), recent: grievances.filter((g) => g.clusterId === c.id) })).sort((a, b) => b.count - a.count);
  const historical = clusters.reduce((s, c) => s + c.historical, 0);
  const total = grievances.length + historical;
  const repeat = rows.reduce((s, r) => s + r.count, 0) - rows.length;
  const rate = Math.round((repeat / total) * 100);
  const top = rows[0];
  const prevented = 23 + rows.filter((r) => r.c.status === "Root Cause Resolved").reduce((s, r) => s + Math.round(r.count * 0.6), 0);

  const kpis = [
    { label: "Total Grievances", value: total, note: `${grievances.length} this week` },
    { label: "Repeat Complaint Rate", value: `${rate}%`, note: "of all grievances" },
    { label: "Top Recurring Hotspot", value: top ? top.c.ward : "—", note: top ? `${top.c.label} · ${top.count}` : "" },
    { label: "Prevented Escalations", value: prevented, note: "via root-cause fixes" },
  ];

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Admin AI Intelligence</h1>
        <p className="mt-1 text-sm text-muted-foreground">Fix the cause once, instead of closing the same complaint again and again.</p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
            <p className="mt-2 truncate text-2xl font-semibold text-primary sm:text-3xl">{k.value}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{k.note}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Recurring Patterns & Clusters</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map(({ c, count, recent }) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{count} complaints about {c.label.toLowerCase()} in {c.ward}</p>
                  <p className="text-xs text-muted-foreground">{c.category}</p>
                </div>
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">{count}</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (count / (top?.count ?? 1)) * 100)}%` }} />
              </div>
              <ul className="mt-3 grid gap-1 text-xs text-muted-foreground">
                {recent.slice(0, 3).map((g) => <li key={g.id} className="truncate">• {g.title}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">AI Root-Cause & Prevention Engine</h2>
        <div className="grid gap-4">
          {rows.map(({ c, count }) => {
            const done = c.status === "Root Cause Resolved";
            return (
              <article key={c.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="grid gap-2 sm:flex sm:items-center sm:justify-between">
                  <h3 className="min-w-0 font-semibold text-foreground">{c.label} · {c.ward} <span className="font-normal text-muted-foreground">({count})</span></h3>
                  <span className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${done ? "bg-success text-success-foreground" : "bg-warning/20 text-warning-foreground"}`}>{c.status}</span>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg bg-muted p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Likely root cause · {c.confidence}%</p>
                    <p className="mt-2 text-sm text-foreground">{c.rootCause}</p>
                  </div>
                  <div className="rounded-lg bg-accent p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">Preventive action plan</p>
                    <ol className="mt-2 grid list-decimal gap-1 pl-5 text-sm text-foreground">
                      {c.plan.map((p) => <li key={p}>{p}</li>)}
                    </ol>
                  </div>
                </div>
                <button type="button" disabled={done} onClick={() => resolve(c.id)} className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:bg-success disabled:text-success-foreground sm:w-auto">
                  {done ? "✓ Preventive fix dispatched" : "Approve & Dispatch Preventive Fix"}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
