"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Assets", ic: "▦" },
  { href: "/email", label: "Posteingang", ic: "✉" },
];

export default function Nav() {
  const path = usePathname();
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path.startsWith("/" + href.split("/")[1]);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-icon" src="/logo-icon.svg" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-word" src="/logo-word.svg" alt="LeaseLens" />
        </div>
      </div>
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={`nav-link${isActive(l.href) ? " active" : ""}`}>
          <span className="ic">{l.ic}</span>
          {l.label}
        </Link>
      ))}
      <div className="spacer" />
      <div className="foot">
        Lease Intelligence Engine<br />
        Source-cited “current truth” — verified offline.
      </div>
    </aside>
  );
}
