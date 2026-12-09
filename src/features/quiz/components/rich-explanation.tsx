"use client";

import { useMemo, useState, type ReactNode } from "react";
import { type ExplanationData } from "@/features/quiz/lib/types";
import { sanitizeSvg } from "@/shared/lib/security/sanitize-svg";
import { Dialog } from "@/shared/components/ui/dialog";
import { Disclosure } from "@/shared/components/ui/disclosure";

// 図（SVG）は固定の暗色面に載せる。配色が各問のデータに直書きされているため。
// 決定木のような細かい図は本文幅だと潰れるため、拡大導線を常に添える。
function Figure({ svg: rawSvg }: { svg: string }) {
  const [zoom, setZoom] = useState(false);
  const svg = useMemo(() => sanitizeSvg(rawSvg).html, [rawSvg]);

  return (
    <>
      <div className="figure-card">
        <div className="figure-head">
          <p className="text-[13px] text-muted">図で見る</p>
          <button className="figure-zoom-btn" onClick={() => setZoom(true)}>
            拡大して見る
          </button>
        </div>
        <div
          className="figure-canvas"
          role="img"
          aria-label="解説の図。拡大して見るボタンで大きく表示できます"
          onClick={() => setZoom(true)}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      <Dialog open={zoom} onClose={() => setZoom(false)} label="解説の図" className="bg-[#141720]">
        <div role="img" aria-label="解説の図" dangerouslySetInnerHTML={{ __html: svg }} />
      </Dialog>
    </>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return <Disclosure summary={label}>{children}</Disclosure>;
}

export function RichExplanation({ data }: { data: ExplanationData }) {
  return (
    <div className="space-y-5 text-[15px] leading-8 text-muted">
      {/* 先に見せるのは「決め手」と図。決め手が無い問題は考え方を先頭に出す */}
      {data.point ? (
        <div className="border-l-2 border-primary pl-4">
          <p className="mb-1 text-[13px] text-muted">決め手</p>
          <p className="text-[16px] text-fg">{data.point}</p>
        </div>
      ) : (
        <div>
          <p className="mb-1 text-[13px] text-muted">考え方</p>
          <p className="text-fg">{data.think}</p>
        </div>
      )}

      {data.viz && <Figure svg={data.viz} />}

      <div>
        <Section label="何を問われているか">
          <p>{data.asked}</p>
        </Section>

        {data.kid && (
          <Section label="ざっくり言うと">
            <p>{data.kid}</p>
          </Section>
        )}

        {data.eg && (
          <Section label="たとえると">
            <p>{data.eg}</p>
          </Section>
        )}

        {data.terms && data.terms.length > 0 && (
          <Section label="キーワード">
            <div className="space-y-2">
              {data.terms.map(([term, def], i) => (
                <div key={i} className="flex flex-wrap gap-x-2">
                  <span className="text-fg">{term}</span>
                  <span>{def}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {data.point && (
          <Section label="考え方">
            <p>{data.think}</p>
          </Section>
        )}

        {data.calc && (
          <Section label="手で計算してみる">
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-card2 px-4 py-3.5 font-mono text-[13px] leading-7 text-fg tabular-nums">
              {data.calc}
            </pre>
          </Section>
        )}

        {data.snippet && (
          <Section label="正しい書き方">
            <pre className="overflow-x-auto rounded-lg bg-card2 px-4 py-3.5 font-mono text-[13px] leading-6 text-muted">
              <code>{data.snippet}</code>
            </pre>
          </Section>
        )}

        {data.vs && (
          <Section label="混同ポイント">
            <p>{data.vs}</p>
          </Section>
        )}

        {data.why_asked && (
          <Section label="なぜ問われるか">
            <p>{data.why_asked}</p>
          </Section>
        )}

        {data.usecase && (
          <Section label="使いどころ・どう役立つか">
            <p>{data.usecase}</p>
          </Section>
        )}

        {data.opt && data.opt.length > 0 && (
          <Section label="選択肢の解説">
            <div className="space-y-2">
              {data.opt.map((o, i) => (
                <div key={i} className="flex gap-3">
                  <span className="w-4 shrink-0 text-muted">{"ABCD"[i]}</span>
                  <span>{o}</span>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
