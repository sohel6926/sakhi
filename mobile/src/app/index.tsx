import { Redirect } from "expo-router";
import { nextRoute, useSession } from "@/lib/session";

export default function Index() {
  const s = useSession();
  return <Redirect href={nextRoute(s) as any} />;
}
