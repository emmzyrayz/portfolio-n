import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nnamdi Emmanuel Dike — Full-stack Developer",
  description: "Selected web applications, open-source contributions and community work by Nnamdi Emmanuel Dike in Awka, Nigeria.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
