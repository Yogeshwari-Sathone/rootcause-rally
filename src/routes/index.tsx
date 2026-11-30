import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CATEGORIES, SAMPLES, useGrievances, type Category, type Cluster } from "../lib/grievances";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Submit Grievance — RootCause AI" },
      { name: "description", content: "Report a civic or campus grievance and get an instant AI check for repeat complaints in your area." },
      { property: "og:title", content: "Submit Grievance — RootCause AI" },
      { property: "og:description", content: "Report a grievance and see if it is part of a recurring pattern." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubmitPage,
});

type Result = { title: string; ward: string; cluster: Cluster | null; similar: number };
const field = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/30";

function SubmitPage() {
  const { submit } = useGrievances();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Water");
  const [ward, setWard] = useState("");
  const [description, setDescription] = useState("");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const loadSample = () => {
    const s = SAMPLES[sampleIdx % SAMPLES.length]!;
    setTitle(s.title); setCategory(s.category); setWard(s.ward); setDescription(s.description);
    setSampleIdx((i) => i + 1);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const r = submit({ title: title.trim(), category, ward: ward.trim(), description: description.trim() });
    setResult({ title: r.grievance.title, ward: r.grievance.ward, cluster: r.cluster, similar: r.similar });
    setTitle(""); setWard(""); setDescription("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-6 grid gap-3 sm:flex sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-foreground">Submit a grievance</h1>
            <p className="mt-1 text-sm text-muted-foreground">Our AI checks instantly whether this issue is already recurring in your area.</p>
          </div>
          <button type="button" onClick={loadSample} className="shrink-0 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-sm font-medium text-accent-foreground hover:bg-secondary">
            Load Sample Repeat Complaints
          </button>
        </div>
        <form onSubmit={onSubmit} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium text-foreground">Title
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={field} placeholder="e.g. Low water pressure in morning supply" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-foreground">Category
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className={field}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-foreground">Location / Ward
              <input required value={ward} onChange={(e) => setWard(e.target.value)} className={field} placeholder="e.g. Zone B" />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium text-foreground">Description
            <textarea required rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className={field} placeholder="Describe what is happening, since when, and where exactly." />
          </label>
          <button type="submit" className="rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Submit & Analyze</button>
        </form>
      </section>

      <aside className="grid content-start gap-4">
        {result ? <AnalysisCard r={result} /> : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">AI analysis</p>
            <p className="mt-1">Submit a grievance to see whether similar complaints already exist nearby and what the likely root cause is.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function AnalysisCard({ r }: { r: Result }) {
  if (!r.cluster) {
    return (
      <div className="rounded-2xl border border-success/40 bg-card p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-success">AI analysis · New issue</p>
        <h2 className="mt-2 text-lg font-semibold text-foreground">No repeat pattern found</h2>
        <p className="mt-1 text-sm text-muted-foreground">"{r.title}" in {r.ward} looks like a fresh issue. It has been logged and will be watched for recurrence.</p>
      </div>
    );
  }
  const c = r.cluster;
  return (
    <div className="rounded-2xl border border-warning bg-card p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-warning-foreground">⚠ AI analysis · Repeat complaint detected</p>
      <h2 className="mt-2 text-lg font-semibold text-foreground">{r.similar} similar complaints already exist in {c.ward}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Your grievance has been linked to the cluster "{c.label}".</p>
      <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
        <p className="font-medium text-foreground">Likely root cause · {c.confidence}% confidence</p>
        <p className="mt-1 text-muted-foreground">{c.rootCause}</p>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Status: <span className={c.status === "Open" ? "font-medium text-primary" : "font-medium text-success"}>{c.status === "Open" ? "Escalated to admin for a preventive fix" : "Root Cause Resolved"}</span></p>
      <Link to="/admin" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">View in Admin AI Intelligence →</Link>
    </div>
  );
}
