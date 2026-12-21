import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft, MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Footer from "@/components/Footer";
import LocaleSwitch from "@/components/LocaleSwitch";
import { localeAlternates, toJsonLd } from "@/lib/seo";
import { BUSINESS, SITE_URL } from "@/lib/site";
import { NEARBY_PLACES, placeMapUrl, nearbyItemListJsonLd, type NearbyPlace } from "@/lib/nearby-places";

type Props = { params: Promise<{ locale: "ms" | "en" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Nearby" });
  const alternates = localeAlternates("/nearby", locale);
  const cover = NEARBY_PLACES[0]?.image;
  return {
    // Inner pages carry no brand suffix (see tests/e2e/titles.spec.ts).
    title: { absolute: t("title") },
    description: t("description"),
    alternates,
    openGraph: {
      title: t("title"),
      siteName: BUSINESS.name,
      description: t("description"),
      url: SITE_URL + alternates.canonical,
      type: "website",
      locale: locale === "en" ? "en_MY" : "ms_MY",
      images: cover ? [cover] : [],
    },
  };
}

function PlaceCard({ place, draft, priority = false }: { place: NearbyPlace; draft: string; priority?: boolean }) {
  const mapUrl = placeMapUrl(place);
  return (
    <li style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* The photo also opens the map. Keyboard users reach the location link instead. */}
      <a href={mapUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true"
        style={{ position: "relative", display: "block", aspectRatio: "4 / 3", borderRadius: "var(--radius-md)", overflow: "hidden", background: "var(--surface)", border: "1px solid var(--border)" }}>
        <Image src={place.image} alt={place.name + ", " + place.location} fill priority={priority} sizes="(min-width: 640px) 33vw, 100vw" style={{ objectFit: "cover" }} />
      </a>
      <h3 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 500, color: "var(--foreground)" }}>{place.name}</h3>
      <p style={{ margin: 0, color: "var(--primary-light)", lineHeight: 1.55 }}>{place.summary}</p>
      <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-muted)" }}>
        <a href={mapUrl} target="_blank" rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>
          <MapPin size={14} aria-hidden="true" />
          {place.location}
        </a>
        {" · "}
        {place.distance}
      </p>
      {place.verified ? null : <p style={{ margin: 0, fontSize: "0.8125rem", color: "var(--text-muted)" }}>{draft}</p>}
    </li>
  );
}

export default async function NearbyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Nearby" });
  const eat = NEARBY_PLACES.filter((p) => p.kind === "eat");
  const fun = NEARBY_PLACES.filter((p) => p.kind === "fun");
  const pageUrl = SITE_URL + localeAlternates("/nearby", locale).canonical;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: BUSINESS.name, item: SITE_URL + (locale === "en" ? "/en" : "") },
      { "@type": "ListItem", position: 2, name: t("eyebrow"), item: pageUrl },
    ],
  };
  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 40 } as const;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(nearbyItemListJsonLd(NEARBY_PLACES, pageUrl)) }} />
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "120px 24px 96px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <Link href="/" className="back-pill">
            <ArrowLeft size={15} />
            {t("back")}
          </Link>
          <LocaleSwitch className="detail-locale" />
        </div>
        <p style={{ margin: "56px 0 12px", fontSize: "0.8125rem", color: "var(--text-muted)" }}>{t("eyebrow")}</p>
        <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1, fontWeight: 500, color: "var(--foreground)" }}>{t("h1")}</h1>
        <p style={{ margin: "16px 0 0", maxWidth: 640, color: "var(--text-muted)", lineHeight: 1.55 }}>{t("intro")}</p>

        <h2 style={{ margin: "72px 0 32px", fontSize: "1.375rem", fontWeight: 500, color: "var(--foreground)" }}>{t("eat")}</h2>
        <ul style={{ ...grid, padding: 0, margin: 0 }}>
          {eat.map((p) => <PlaceCard key={p.name} place={p} draft={t("draft")} priority />)}
        </ul>

        <h2 style={{ margin: "72px 0 32px", fontSize: "1.375rem", fontWeight: 500, color: "var(--foreground)" }}>{t("fun")}</h2>
        <ul style={{ ...grid, padding: 0, margin: 0 }}>
          {fun.map((p) => <PlaceCard key={p.name} place={p} draft={t("draft")} />)}
        </ul>
      </main>
      <Footer />
    </>
  );
}
