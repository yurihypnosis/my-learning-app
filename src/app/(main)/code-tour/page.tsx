import type { Metadata } from "next";
import { CodeTourClient } from "./code-tour-client";

export const metadata: Metadata = { title: "コードの読み方" };

export default function CodeTourPage() {
  return <CodeTourClient />;
}
