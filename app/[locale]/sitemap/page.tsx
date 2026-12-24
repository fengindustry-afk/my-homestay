import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

type Props = { params: Promise<{ locale: "ms" | "en" }> };

// Human-readable page list. Crawlers use /sitemap.xml; this page is for visitors.
export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Footer" });
  return { title: t("sitemap"), robots: { index: true, follow: true } };
}

async function getRooms(): Promise<{ id: number; title: string }[]> {
  try {
    const { data } = await supabaseAdmin.from("rooms").select("id, title").order("id");
    return (data ?? []) as { id: number; title: string }[];
  } catch {
    // If the DB is unreachable, the page still lists the static pages.
    return [];
  }
}

export default async function SitemapPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Footer");
  const tNav = await getTranslations("Nav");
  const tLanding = await getTranslations("Landing");
  const rooms = await getRooms();

  const pages = [
    { href: "/", label: tNav("home") },
    { href: "/family-day", label: tLanding("familyDay.nav") },
    { href: "/dewan-majlis-banting", label: tLanding("hall.nav") },
    { href: "/nearby", label: t("nearby") },
  ] as const;

  return (
    <main className="wrap" style={{ padding: "48px 0" }}>
      <h1>{t("sitemap")}</h1>
      <ul>
        {pages.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>{p.label}</Link>
          </li>
        ))}
      </ul>
      <h2>{t("ourRooms")}</h2>
      <ul>
        {rooms.map((r) => (
          <li key={r.id}>
            <Link href={`/homestay/${r.id}`}>{r.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
