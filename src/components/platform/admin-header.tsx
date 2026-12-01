import Link from "next/link";
import { logout } from "@/app/(platform)/admin/actions";
import { buttonClass } from "@/components/ui/form";
import { Logo } from "./logo";

export function AdminHeader({ email, children }: { email: string; children?: React.ReactNode }) {
  return (
    <header className="border-b border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-4">
          <Link href="/admin" aria-label="I tuoi siti">
            <Logo />
          </Link>
          {children}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-ink-soft sm:inline">{email}</span>
          <form action={logout}>
            <button type="submit" className={buttonClass.ghost}>
              Esci
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
