"use client";

import { LuSearch } from "react-icons/lu";
import { openHandbookSearch } from "./HandbookSearch";

// The large search trigger on the /handbooks index. It opens the same shared
// modal as the header's search field and the ⌘K shortcut.
export default function HandbookSearchButton() {
  return (
    <button
      type="button"
      onClick={openHandbookSearch}
      className="group flex h-12 w-full max-w-[26rem] items-center gap-3 rounded-xl border border-darkBorder bg-darkSurface/80 px-4 text-left text-[0.9375rem] text-textFaint backdrop-blur-sm transition-colors hover:border-primaryColor/40"
    >
      <LuSearch className="h-4 w-4 text-textColor transition-colors group-hover:text-primaryColor" />
      Search every handbook
      <span className="ml-auto hidden gap-1 sm:flex">
        <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none text-textColor">
          ⌘
        </kbd>
        <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none text-textColor">
          K
        </kbd>
      </span>
    </button>
  );
}
