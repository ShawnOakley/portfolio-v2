/**
 * The short summary at the top of a journal-style page: what the entry is
 * and where it stands, then the lessons someone doing the same work could use.
 * It sits right after the h1 and lede, so its h2 and h3 keep the heading
 * order valid before the page's first h2 section.
 */
export function Tldr({
  summary,
  lessons,
}: {
  summary: React.ReactNode[];
  lessons: React.ReactNode[];
}) {
  return (
    <aside
      aria-labelledby="tldr"
      className="mt-site-5 rounded-site border border-rule-strong border-l-[3px] border-l-accent bg-paper-raised px-site-5 py-site-4 font-sans"
    >
      <h2 id="tldr" className="text-step-1">
        TL;DR
      </h2>
      <ul className="mt-site-2 mb-0 list-disc pl-site-5 [&>li+li]:mt-site-1">
        {summary.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
      <h3 className="mt-site-4 text-step-0">What I learned</h3>
      <ul className="mt-site-2 mb-0 list-disc pl-site-5 [&>li+li]:mt-site-1">
        {lessons.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
