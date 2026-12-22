// Lightweight skeleton screens (restored 2026-12-22 at Noman's instruction).
// Shown only while actually waiting (route chunk / first data load) —
// prerendered/instant content is never delayed or replaced by these.
export type SkelVariant = "home" | "cards" | "list" | "detail";

export function skelVariantFor(path: string): SkelVariant {
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return "home";
  if (parts.length > 1) return "detail";
  if (["departments", "activities", "goals", "faq", "committee"].includes(parts[0])) return "list";
  return "cards";
}

function Lines({ n = 3 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className={"skelLine" + (i === n - 1 ? " short" : "")} />
      ))}
    </>
  );
}

export default function Skeleton({ variant = "cards" }: { variant?: SkelVariant }) {
  return (
    <main id="app" aria-busy="true">
      <span className="skelSr" role="status">লোড হচ্ছে…</span>
      <div className="skelWrap" aria-hidden="true">
        {variant === "home" ? (
          <div className="skelHero">
            <div className="wrap">
              <div className="skelLine gold w30" />
              <div className="skelLine light big w70" />
              <div className="skelLine light big w50" />
              <div className="skelLine light w60" />
              <div className="skelBtns"><div className="skelBtn" /><div className="skelBtn ghost" /></div>
            </div>
          </div>
        ) : (
          <div className="skelPageHero">
            <div className="wrap">
              <div className="skelLine gold w30 center" />
              <div className="skelLine light big w50 center" />
              <div className="skelLine light w40 center" />
            </div>
          </div>
        )}
        <section>
          <div className="wrap">
            {variant === "detail" ? (
              <div className="skelDetail">
                <div className="skelImg wide" />
                <div className="skelLine title w70" />
                <Lines n={4} />
                <div className="skelLine title w40" />
                <Lines n={3} />
                <div className="skelBtns"><div className="skelBtn" /><div className="skelBtn ghost" /></div>
              </div>
            ) : variant === "list" ? (
              <div className="skelList">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skelRow">
                    <div className="skelDot" />
                    <div className="skelRowBody"><div className="skelLine w70" /><div className="skelLine w50" /></div>
                    <div className="skelPill" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="skelHead">
                  <div className="skelLine gold w30 center" />
                  <div className="skelLine title w50 center" />
                </div>
                <div className="skelGrid">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skelCard">
                      <div className="skelImg" />
                      <div className="skelLine title w80" />
                      <Lines n={2} />
                      <div className="skelBtn" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
