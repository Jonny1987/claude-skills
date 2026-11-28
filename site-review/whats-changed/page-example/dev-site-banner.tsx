import { Link } from "@tanstack/react-router";
import { History } from "lucide-react";

const button =
  "inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-amber-900/25 bg-white/70 px-2.5 py-1 text-xs font-semibold text-amber-950 transition hover:bg-white sm:px-3";
const here = { className: "bg-amber-950 text-amber-50 border-amber-950 hover:bg-amber-950" };

/** EXAMPLE. A strip across the top of every page of the development site (never production),
 *  with the way to its record of changes. */
export function DevSiteBanner() {
  return (
    <div
      role="region"
      aria-label="Development site"
      className="border-b border-amber-300 bg-amber-100 text-amber-950"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 sm:px-5">
        <p className="min-w-0 text-sm font-semibold">
          {/* On a phone the strip stays one line, so it says less. */}
          <span className="sm:hidden">Dev site</span>
          <span className="hidden sm:inline">Development site</span>
          <span className="hidden font-normal md:inline">
            {" "}
            · test data, and changes before they reach the live site
          </span>
        </p>
        <nav aria-label="For the team" className="ml-auto flex gap-1.5">
          <Link to="/changes" className={button} activeProps={here}>
            <History aria-hidden className="size-3.5 max-[359px]:hidden" />
            What's changed
          </Link>
        </nav>
      </div>
    </div>
  );
}
