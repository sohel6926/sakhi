import { Redirect } from "expo-router";
import { useStore } from "@/lib/store";

export default function Index() {
  const { parent, children, paywallSeen } = useStore();
  if (!parent) return <Redirect href="/welcome" />;
  if (children.length === 0) return <Redirect href="/child" />;
  if (!paywallSeen) return <Redirect href="/paywall" />;
  return <Redirect href="/home" />;
}
