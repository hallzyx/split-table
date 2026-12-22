import type { Metadata } from "next";
import { Demo } from "./demo";

export const metadata: Metadata = { title: "Live demo" };

export default function Page() {
  return <Demo />;
}
