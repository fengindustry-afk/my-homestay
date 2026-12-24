import { useTranslations } from "next-intl";
import { BUSINESS } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import LocaleSwitch from "./LocaleSwitch";

// Absolute so they also work from pages other than the homepage.
const QUICK_LINKS = ["home", "rooms", "amenities", "gallery", "contact"] as const;

const HOMESTAY_TYPES = ["typeBungalow", "typeStudio", "typeFamily", "typeHoliday", "typeTiny", "typeHall"] as const;

export default function Footer() {
    const { address } = BUSINESS;
    const t = useTranslations("Footer");
    const tNav = useTranslations("Nav");
    const tSearch = useTranslations("Search");
    const tLanding = useTranslations("Landing");
    // "/" or "/en/", so the links stay in the visitor's language.
    const home = t("homePath");
    return (
        <footer className="footer">
            <div className="wrap">
                <div className="footer-grid">
                    {/* Explore */}
                    <div>
                        <h4 className="footer-title">{t("quickLinks")}</h4>
                        {QUICK_LINKS.map((k) => (
                            // Plain <a>, not next/link: Lenis smooth-scrolls same-page anchors with the navbar offset.
                            <a key={k} href={`${home}#${k}`} className="footer-link">{k === "rooms" ? t("ourRooms") : tNav(k)}</a>
                        ))}
                        <Link href="/family-day" className="footer-link">{tLanding("familyDay.nav")}</Link>
                        <Link href="/dewan-majlis-banting" className="footer-link">{tLanding("hall.nav")}</Link>
                        <Link href="/sitemap" className="footer-link">{t("sitemap")}</Link>
                    </div>

                    {/* Brand, centred */}
                    <div className="footer-brand">
                        <div className="footer-emblem" aria-hidden="true">I</div>
                        <span className="footer-wordmark">{BUSINESS.name}</span>
                        <p className="footer-tagline">
                            {t.rich("tagline", {
                                admin: (c) => <a href="/finest-touch" style={{ textDecoration: "none", color: "inherit" }}>{c}</a>,
                            })}
                        </p>
                    </div>

                    {/* Contact */}
                    <div className="footer-contact">
                        <h4 className="footer-title">{t("contactInfo")}</h4>
                        <p>
                            {address.street}<br />
                            {address.locality} {address.postalCode},<br />
                            {address.region}
                        </p>
                        <p>
                            {BUSINESS.phones.map((p) => (
                                <span key={p}>{p}<br /></span>
                            ))}
                            {BUSINESS.email}
                        </p>
                    </div>
                </div>

                <div className="footer-types">
                    <h4 className="footer-title">{t("types")}</h4>
                    <ul className="footer-type-list">
                        {HOMESTAY_TYPES.map((r) => (
                            <li key={r} className="footer-type">{tSearch(r)}</li>
                        ))}
                    </ul>
                </div>

                <div className="footer-bottom">
                    <span>{t("rights", { name: BUSINESS.name })}</span>
                    <LocaleSwitch className="footer-locale" />
                    <div className="footer-social">
                        <a href="https://facebook.com/indahmoribhomestay" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22z"/></svg></a>
                        <a href="https://www.instagram.com/homestaymorib" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
                        <a href="https://www.tiktok.com/@indahmorib_" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.7h-3.3v13.5a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.9a6 6 0 1 0 5.1 5.9V8.9a8 8 0 0 0 4.8 1.6V7.2a4.8 4.8 0 0 1-1-.5z"/></svg></a>
                        {/*<a href="https://x.com/indahmorib" target="_blank" rel="noopener noreferrer" aria-label="X">X</a>
                        //<a href="https://youtube.com/@indahmoribhomestay" target="_blank" rel="noopener noreferrer" aria-label="YouTube">Yt</a>
                        */}
                    </div>
                </div>
            </div>
        </footer>
    );
}
