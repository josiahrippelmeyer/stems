"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Events", href: "/" },
  { label: "Recipes", href: "/recipes" },
  { label: "Proposals", href: "/proposals" },
  { label: "Components", href: "/components" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 border-r border-zinc-200 bg-zinc-50 flex flex-col">
      <div className="px-5 py-5">
        <Link href="/" className="text-lg font-bold tracking-tight text-zinc-900">
          Stems
        </Link>
      </div>

      <nav className="flex-1 flex flex-col gap-0.5 px-3">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/events")
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-zinc-200/70 font-semibold text-zinc-900"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 px-3 py-3">
        <Link
          href="/settings"
          className={`block rounded-md px-3 py-2 text-sm transition-colors ${
            pathname === "/settings"
              ? "bg-zinc-200/70 font-semibold text-zinc-900"
              : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          }`}
        >
          Settings
        </Link>
      </div>
    </aside>
  );
}
