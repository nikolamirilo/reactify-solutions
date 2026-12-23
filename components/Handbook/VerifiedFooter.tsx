import { HandbookPageMeta } from "@/lib/handbooks";

export default function VerifiedFooter({ meta }: { meta: HandbookPageMeta }) {
  return (
    <div className="mt-14 max-w-[42rem] border-t border-darkBorder pt-5 font-mono text-[0.7188rem] text-textFaint">
      Last reviewed {formatDate(meta.lastReviewed)}
      {meta.verifiedAgainst ? <> · verified against {meta.verifiedAgainst}</> : null}
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}
