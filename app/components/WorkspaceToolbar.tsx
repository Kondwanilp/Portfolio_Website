"use client";
import Link from "next/link";
import { LabReturnLink } from "./LabJourney";
import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { collectionForPath, publicCollections } from "@/lib/public-navigation";

export default function WorkspaceToolbar({ resume }: { resume: ReactNode }) {
  const pathname = usePathname();
  const collection = collectionForPath(pathname);
  return (
    <header className="v3-toolbar">
      <LabReturnLink
        href="/"
        className="v3-toolbar-home"
        aria-current={pathname === "/" ? "page" : undefined}
      >
        Home
      </LabReturnLink>
      <div className="v3-toolbar-location" aria-label="Current section">
        {pathname !== "/" && (
          <>
            <span className="v3-toolbar-separator" aria-hidden="true">
              /
            </span>
            <strong>{collection.label}</strong>
          </>
        )}
      </div>
      <div className="v3-toolbar-actions">{resume}</div>
      <details className="kw-mobile-menu" onKeyDown={event => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary>Sections <span aria-hidden="true">⌄</span></summary>
        <nav className="kw-mobile-menu-list" aria-label="Section navigation">
          {publicCollections.filter(item => item.href !== "/").map(item => (
            <Link key={item.href} href={item.href}
              aria-current={pathname === item.href || pathname.startsWith(item.href + "/") ? "page" : undefined}
              onClick={event => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}>
              {item.label}
            </Link>
          ))}
        </nav>
      </details>
    </header>
  );
}
