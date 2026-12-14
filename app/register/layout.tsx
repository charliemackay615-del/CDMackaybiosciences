import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create a Membership | CDMbiosciences",
  description: "Join the CDMbiosciences community for source-linked biology learning and member discussions.",
  alternates: { canonical: "/register" },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
