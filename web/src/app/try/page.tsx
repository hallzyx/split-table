import type { Metadata } from "next";
import { TryIt } from "./try-it";

export const metadata: Metadata = { title: "Try it yourself" };

export default function Page() {
  return <TryIt />;
}
