import { useEffect, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import style from "./Navigation.module.css";

import { tabs } from "./tabs";
import type { Tab } from "./tabs";
import NavDropdown from "./NavDropdown";
import { Logo } from "@/assets";
import { Roll } from "@/components/Roll";
import { scrollToTop } from "@/utils";
import { cn } from "@/lib/utils";
import site from "@/config/site";
import { useScrolled } from "@/hooks/useScrolled";
import { useScrollLock } from "@/hooks/useScrollLock";

import CatalogueBtn from "./CatalogueBtn";

/* =========================================================
   CONSTANTS
========================================================= */

const MOBILE_MENU_ID = "mobile-navigation";
const DESKTOP_QUERY = "(min-width: 768px)";
const BRAND_VISIBLE_WORDS = 2;

const stagger = (index: number) => ({ "--i": index }) as CSSProperties;

/* =========================================================
   BRAND NAME SPLIT
========================================================= */

function splitBrandName(name = "") {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length <= BRAND_VISIBLE_WORDS) {
        return { start: name, rest: "" };
    }

    return {
        start: words.slice(0, BRAND_VISIBLE_WORDS).join(" "),
        rest: words.slice(BRAND_VISIBLE_WORDS).join(" "),
    };
}

/* =========================================================
   ACTIVE SECTION
========================================================= */

function useActiveSection(ids: string[], enabled: boolean) {
    const [active, setActive] = useState<string | null>(null);

    const key = ids.join("|");

    useEffect(() => {
        if (!enabled) {
            setActive(null);
            return;
        }

        const elements = key
            .split("|")
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const entering = entries.find((e) => e.isIntersecting);

                if (entering) {
                    setActive(entering.target.id);
                    return;
                }

                setActive((current) =>
                    entries.some((e) => e.target.id === current)
                        ? null
                        : current
                );
            },
            { rootMargin: "-45% 0px -50% 0px" }
        );

        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [key, enabled]);

    return active;
}

/* =========================================================
   NAVIGATION
========================================================= */

export default function Navigation() {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const scrolled = useScrolled(50);
    const [menuOpen, setMenuOpen] = useState(false);

    const [expandedId, setExpandedId] = useState<number | null>(null);

    const onHome = pathname === "/" || pathname === "/home";
    const activeSection = useActiveSection(
        tabs.map((tab) => tab.hash),
        onHome
    );

    const brand = splitBrandName(site.companyName);

    const floating = scrolled;

    const closeMenu = () => setMenuOpen(false);

    /* =======================================================
       SECTION LINKS
    ======================================================= */

    const goTo = (event: MouseEvent<HTMLAnchorElement>, hash: string) => {
        const wasOpen = menuOpen;

        closeMenu();

        if (!onHome) {
            event.preventDefault();
            navigate({ pathname: "/", hash: `#${hash}` });
            return;
        }

        const target = document.getElementById(hash);

        if (!target) return;

        event.preventDefault();

        window.setTimeout(
            () => target.scrollIntoView({ behavior: "smooth" }),
            wasOpen ? 80 : 0
        );
    };

    const goHome = () => {
        const wasOpen = menuOpen;

        closeMenu();

        window.setTimeout(scrollToTop, wasOpen ? 80 : 0);
    };

    /* =======================================================
       DESKTOP / DOCK LINK
    ======================================================= */

    const renderTab = (tab: Tab, placement: "down" | "up") => {
        const { id, title, hash, children } = tab;

        const isActive = activeSection === hash;
        const childActive =
            children?.some((child) => child.href === pathname) ?? false;

        const link = (
            <Link
                key={id}
                to={{ pathname: "/", hash: `#${hash}` }}
                onClick={(event) => goTo(event, hash)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                    style.link,
                    (isActive || childActive) && style.linkActive
                )}>
                {title}
            </Link>
        );

        if (!children?.length) return link;

        return (
            <NavDropdown
                key={id}
                trigger={link}
                items={children}
                label={`${title} pages`}
                placement={placement}
            />
        );
    };

    /* =======================================================
       MOBILE MENU
    ======================================================= */

    useScrollLock(menuOpen);

    useEffect(() => {
        if (!menuOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };

        document.addEventListener("keydown", onKeyDown);

        return () => document.removeEventListener("keydown", onKeyDown);
    }, [menuOpen]);

    useEffect(() => {
        const query = window.matchMedia(DESKTOP_QUERY);

        const onChange = (event: MediaQueryListEvent) => {
            if (event.matches) setMenuOpen(false);
        };

        query.addEventListener("change", onChange);

        return () => query.removeEventListener("change", onChange);
    }, []);

    return (
        <>
            {/* =================================================
                HEADER (DESKTOP ONLY)
            ================================================= */}

            <header
                className={cn(
                    style.header,
                    scrolled && style.headerScrolled,
                    floating && style.headerHidden
                )}>
                <div aria-hidden="true" className={style.backdrop} />

                <div className={style.row}>

                    {/* BRAND */}

                    <Link
                        to="/"
                        data-roll
                        onClick={goHome}
                        className={style.brand}
                        aria-label={`${site.companyName} | Homepage`}>

                        <img
                            src={Logo}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className={style.brandLogo}
                        />

                        <span className={style.companyName}>
                            <Roll>{brand.start}</Roll>

                            {brand.rest && (
                                <span aria-hidden="true" className={style.rest}>
                                    <span className={style.restClip}>
                                        <span className={style.restText}>
                                            {brand.rest}
                                        </span>
                                    </span>
                                </span>
                            )}
                        </span>
                    </Link>

                    {/* DESKTOP LINKS */}

                    <nav className={style.nav} aria-label="Primary navigation">
                        {tabs.map((tab) => renderTab(tab, "down"))}
                    </nav>

                    {/* ACTIONS */}

                    <div className={style.actions}>
                        <div className={style.headerCta}>
                            <CatalogueBtn />
                        </div>
                    </div>

                </div>
            </header>

            {/* =================================================
                FLOATING DOCK (DESKTOP ONLY)
            ================================================= */}

            <nav
                aria-label="Quick navigation"
                className={cn(style.dock, floating && style.dockVisible)}>

                <Link
                    to="/"
                    onClick={goHome}
                    className={style.dockBrand}
                    aria-label={`${site.companyName} | Homepage`}>

                    <img
                        src={Logo}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className={style.dockLogo}
                    />
                </Link>

                <div className={style.dockLinks}>
                    {tabs.map((tab) => renderTab(tab, "up"))}
                </div>

                <div className={style.dockCta}>
                    <CatalogueBtn />
                </div>
            </nav>

            {/* =================================================
                FLOATING BURGER
            ================================================= */}

            <button
                type="button"
                className={cn(
                    style.menuToggle,
                    style.fab,
                    menuOpen && style.menuToggleOpen
                )}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-controls={MOBILE_MENU_ID}
                aria-label={
                    menuOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                }>
                <span
                    aria-hidden="true"
                    className={cn(
                        style.menuLine,
                        menuOpen && style.menuLineTopOpen
                    )}
                />

                <span
                    aria-hidden="true"
                    className={cn(
                        style.menuLine,
                        style.menuLineShort,
                        menuOpen && style.menuLineBottomOpen
                    )}
                />
            </button>

            {/* =================================================
                MOBILE PANEL
            ================================================= */}

            <div
                id={MOBILE_MENU_ID}
                className={cn(
                    style.mobilePanel,
                    menuOpen && style.mobilePanelOpen
                )}>

                {/* ===== BRAND ===== */}

                <div className={style.mobileTop}>
                    <Link
                        to="/"
                        onClick={goHome}
                        className={style.mobileBrand}
                        aria-label={`${site.companyName} | Homepage`}>
                        <img
                            src={Logo}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className={style.mobileLogo}
                        />

                        <span className={style.mobileBrandName}>
                            {site.companyName}
                        </span>
                    </Link>
                </div>

                {/* ===== LINKS ===== */}

                <nav className={style.mobileNav} aria-label="Mobile navigation">
                    {tabs.map(({ id, title, hash, children }, index) => {
                        const isActive = activeSection === hash;
                        const childActive =
                            children?.some((child) => child.href === pathname) ??
                            false;

                        const label = (
                            <>
                                <span className={style.mobileIndex}>
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className={style.mobileTitle}>
                                    {title}
                                </span>
                            </>
                        );

                        /* ===== PLAIN LINK ===== */

                        if (!children?.length) {
                            return (
                                <div
                                    key={id}
                                    className={style.mobileItem}
                                    style={stagger(index)}>
                                    <Link
                                        to={{ pathname: "/", hash: `#${hash}` }}
                                        onClick={(event) => goTo(event, hash)}
                                        className={cn(
                                            style.mobileLink,
                                            isActive && style.mobileLinkActive
                                        )}>
                                        {label}
                                    </Link>
                                </div>
                            );
                        }

                        /* ===== LINK + ACCORDION ===== */

                        const expanded = expandedId === id;
                        const subId = `${MOBILE_MENU_ID}-${id}-pages`;

                        return (
                            <div
                                key={id}
                                className={style.mobileItem}
                                style={stagger(index)}>
                                <div className={style.mobileRow}>
                                    <Link
                                        to={{ pathname: "/", hash: `#${hash}` }}
                                        onClick={(event) => goTo(event, hash)}
                                        className={cn(
                                            style.mobileLink,
                                            style.mobileRowLink,
                                            (isActive || childActive) &&
                                                style.mobileLinkActive
                                        )}>
                                        {label}
                                    </Link>

                                    <button
                                        type="button"
                                        className={cn(
                                            style.mobileToggle,
                                            expanded && style.mobileToggleOpen
                                        )}
                                        aria-expanded={expanded}
                                        aria-controls={subId}
                                        aria-label={`${
                                            expanded ? "Collapse" : "Expand"
                                        } ${title} pages`}
                                        onClick={() =>
                                            setExpandedId(expanded ? null : id)
                                        }
                                    />
                                </div>

                                <div
                                    id={subId}
                                    className={cn(
                                        style.mobileSub,
                                        expanded && style.mobileSubOpen
                                    )}>
                                    <div className={style.mobileSubInner}>
                                        <ul role="list">
                                            {children.map((child) => {
                                                const current =
                                                    child.href === pathname;

                                                return (
                                                    <li key={child.href}>
                                                        <Link
                                                            to={child.href}
                                                            onClick={closeMenu}
                                                            aria-current={
                                                                current
                                                                    ? "page"
                                                                    : undefined
                                                            }
                                                            className={cn(
                                                                style.mobileSubLink,
                                                                current &&
                                                                    style.mobileSubLinkActive
                                                            )}>
                                                            {child.title}
                                                        </Link>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </nav>

                {/* ===== CATALOGUE ===== */}

                <div
                    className={cn(style.mobileItem, style.mobileCta)}
                    style={stagger(tabs.length)}>
                    <CatalogueBtn />
                </div>
            </div>
        </>
    );
}