import { createContext, useContext, useState, type ReactNode } from "react";

export const CATEGORIES = ["Water", "Roads", "Electricity", "Sanitation", "IT/Campus"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Grievance = {
  id: string;
  title: string;
  category: Category;
  ward: string;
  description: string;
  date: string;
  clusterId: string | null;
};

export type Cluster = {
  id: string;
  label: string;
  category: Category;
  ward: string;
  keywords: string[];
  historical: number;
  rootCause: string;
  confidence: number;
  plan: string[];
  status: "Open" | "Root Cause Resolved";
};

const CLUSTERS: Cluster[] = [
  {
    id: "c-water-b", label: "Low water pressure", category: "Water", ward: "Zone B",
    keywords: ["pressure", "water", "supply", "tap"], historical: 12, confidence: 91,
    rootCause: "Aging pipeline valve failure at the Zone B distribution junction, not individual house blockages.",
    plan: ["Replace the main sluice valve at the Zone B junction", "Install a pressure sensor at the ward inlet", "Schedule quarterly valve inspection"],
    status: "Open",
  },
  {
    id: "c-power-12", label: "Frequent power cuts", category: "Electricity", ward: "Ward 12",
    keywords: ["power", "cut", "outage", "electricity", "voltage", "transformer"], historical: 9, confidence: 87,
    rootCause: "Overloaded 250 kVA transformer exceeding rated capacity during evening peak hours.",
    plan: ["Upgrade to a 400 kVA transformer", "Split the feeder load across two circuits", "Add a load-monitoring meter"],
    status: "Open",
  },
  {
    id: "c-garbage-7", label: "Garbage not collected", category: "Sanitation", ward: "Ward 7",
    keywords: ["garbage", "waste", "collection", "dustbin", "smell"], historical: 7, confidence: 83,
    rootCause: "Collection route skips the market lane because the truck cannot enter the narrow street.",
    plan: ["Assign a small e-cart for the market lane", "Add two community bins at the lane entrance", "Publish the revised pickup schedule"],
    status: "Open",
  },
  {
    id: "c-wifi-hostel", label: "Wi-Fi drops in hostel", category: "IT/Campus", ward: "Hostel Block C",
    keywords: ["wifi", "wi-fi", "internet", "network", "router"], historical: 5, confidence: 79,
    rootCause: "Single access point per floor serving 120+ devices; channel congestion, not device faults.",
    plan: ["Add two mesh access points per floor", "Move to 5 GHz band steering", "Cap per-device bandwidth at peak hours"],
    status: "Open",
  },
];

const SEED: Grievance[] = [
  { id: "g1", title: "Very low water pressure since a week", category: "Water", ward: "Zone B", description: "Water barely comes out of the tap on the first floor in the morning supply hours.", date: "2026-11-24", clusterId: "c-water-b" },
  { id: "g2", title: "No water pressure in morning supply", category: "Water", ward: "Zone B", description: "Our society in Sector 4 gets only a trickle. Motor cannot pull water to the tank.", date: "2026-11-27", clusterId: "c-water-b" },
  { id: "g3", title: "Power cut every evening 7–9 pm", category: "Electricity", ward: "Ward 12", description: "Daily outage during peak hours, voltage fluctuates and appliances get damaged.", date: "2026-11-25", clusterId: "c-power-12" },
  { id: "g4", title: "Transformer tripping again", category: "Electricity", ward: "Ward 12", description: "The transformer near Shivaji Chowk trips almost daily. Third complaint this month.", date: "2026-11-28", clusterId: "c-power-12" },
  { id: "g5", title: "Garbage not collected for 4 days", category: "Sanitation", ward: "Ward 7", description: "Market lane dustbins overflowing, terrible smell and stray dogs.", date: "2026-11-26", clusterId: "c-garbage-7" },
  { id: "g6", title: "Waste collection truck skipping our lane", category: "Sanitation", ward: "Ward 7", description: "The truck never enters the vegetable market lane. Garbage piles up near the temple.", date: "2026-11-29", clusterId: "c-garbage-7" },
  { id: "g7", title: "Hostel Wi-Fi disconnects at night", category: "IT/Campus", ward: "Hostel Block C", description: "Internet drops every 10 minutes after 9 pm, cannot attend online classes.", date: "2026-11-27", clusterId: "c-wifi-hostel" },
  { id: "g8", title: "Large pothole near bus stop", category: "Roads", ward: "Ward 3", description: "Deep pothole on MG Road near the bus stop, two-wheelers skidding.", date: "2026-11-28", clusterId: null },
];

export const SAMPLES: Omit<Grievance, "id" | "date" | "clusterId">[] = [
  { title: "Water pressure too low again", category: "Water", ward: "Zone B", description: "Fourth time this month the morning supply has almost no pressure in our building." },
  { title: "Evening power outage again", category: "Electricity", ward: "Ward 12", description: "Power went off at 7:15 pm again today. The transformer makes a loud noise before tripping." },
  { title: "Garbage piling up in market lane", category: "Sanitation", ward: "Ward 7", description: "No waste collection for three days, dustbins overflowing near the vegetable market." },
  { title: "Wi-Fi not working in Block C", category: "IT/Campus", ward: "Hostel Block C", description: "Network keeps disconnecting on the 2nd floor, router light keeps blinking." },
];

export function matchCluster(clusters: Cluster[], g: Pick<Grievance, "category" | "ward" | "title" | "description">): Cluster | null {
  const text = `${g.title} ${g.description}`.toLowerCase();
  const ward = g.ward.trim().toLowerCase();
  return (
    clusters.find(
      (c) => c.category === g.category && c.ward.toLowerCase() === ward && c.keywords.some((k) => text.includes(k)),
    ) ?? null
  );
}

type Store = {
  grievances: Grievance[];
  clusters: Cluster[];
  submit: (g: Omit<Grievance, "id" | "date" | "clusterId">) => { grievance: Grievance; cluster: Cluster | null; similar: number };
  resolve: (clusterId: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function GrievanceProvider({ children }: { children: ReactNode }) {
  const [grievances, setGrievances] = useState<Grievance[]>(SEED);
  const [clusters, setClusters] = useState<Cluster[]>(CLUSTERS);

  const submit: Store["submit"] = (input) => {
    const cluster = matchCluster(clusters, input);
    const grievance: Grievance = {
      ...input,
      id: `g${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      clusterId: cluster?.id ?? null,
    };
    const similar = cluster ? clusterCount(cluster, grievances) : 0;
    setGrievances((prev) => [grievance, ...prev]);
    return { grievance, cluster, similar };
  };

  const resolve = (id: string) =>
    setClusters((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Root Cause Resolved" } : c)));

  return <Ctx.Provider value={{ grievances, clusters, submit, resolve }}>{children}</Ctx.Provider>;
}

export function clusterCount(c: Cluster, grievances: Grievance[]) {
  return c.historical + grievances.filter((g) => g.clusterId === c.id).length;
}

export function useGrievances() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useGrievances must be inside GrievanceProvider");
  return s;
}
