import type { Metadata } from "next";

// /booking-sent is a post-action page. Keep it out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
