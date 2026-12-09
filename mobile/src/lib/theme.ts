export const colors = {
  pink: "#E0407B",
  pinkDark: "#C22C63",
  pinkSoft: "#FDE8F0",
  purple: "#7B3FA0",
  purpleSoft: "#F2E9F8",
  amber: "#F5A623",
  amberSoft: "#FFF4E0",
  green: "#1E9E62",
  greenSoft: "#E3F6EC",
  red: "#E5383B",
  redSoft: "#FDECEC",
  ink: "#1E1B26",
  muted: "#7A7486",
  line: "#EFE9F1",
  bg: "#FBF7FA",
  card: "#FFFFFF",
};

export const gradients = {
  brand: ["#E0407B", "#9B3FA8"] as const,
  warm: ["#FF8A5B", "#E0407B"] as const,
  gold: ["#F5A623", "#E0407B"] as const,
  urgent: ["#E5383B", "#FF6B5B"] as const,
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = (n: number) => n * 4;

export function rupees(n: number | null | undefined) {
  if (n == null) return "";
  return "₹" + n.toLocaleString("en-IN");
}

export function timeAgo(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function initials(name?: string | null) {
  return (name ?? "S")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function eventDate(iso: string) {
  const d = new Date(iso);
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleString("en-IN", { month: "short" }).toUpperCase(),
    time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
    weekday: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
  };
}

export function formatTower(tower?: string | null) {
  if (!tower) return "";
  const t = tower.trim();
  return /^tower\b/i.test(t) ? t : `Tower ${t}`;
}
