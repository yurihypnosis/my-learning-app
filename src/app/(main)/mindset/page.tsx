import type { Metadata } from "next";
import { MindsetClient } from "./mindset-client";

export const metadata: Metadata = { title: "思考フレーム" };

export default function MindsetPage() {
  return <MindsetClient />;
}
