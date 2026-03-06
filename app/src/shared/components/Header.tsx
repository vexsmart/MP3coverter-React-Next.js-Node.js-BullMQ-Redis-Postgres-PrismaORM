"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/shared/components/ui";

export function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Convert" },
    { href: "/history", label: "History" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 glass">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center glow-accent transition-transform group-hover:scale-110">
            <svg className="w-4 h-4 text-[#111]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight">YTConvert</span>
        </Link>

        {status === "authenticated" && (
          <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-accent ${
                  pathname === link.href ? "text-accent" : "text-text-secondary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4">
          {status === "loading" ? (
            <div className="w-20 h-8 skeleton" />
          ) : session ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-text-secondary hidden sm:inline-block">
                {session.user?.name || session.user?.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
