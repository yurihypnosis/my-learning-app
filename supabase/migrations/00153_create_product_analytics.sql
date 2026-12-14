BEGIN;

-- toCプロダクトのデータ分析の教科書（資格に紐づかない教養ドリル）。
-- sort_order は既存の最大値の次。問題の追加は別マイグレーション（00154〜）で行う。
INSERT INTO public.subjects (slug, name, description, color, sort_order, is_active)
SELECT 'product-analytics',
       'toCプロダクトのデータ分析の教科書',
       'toCアプリの効果測定と品質確認のための判断を問う教養ドリル。指標設計、イベント計測、ファネルとリテンション、A/Bテストの設計と読み方、実験できないときの効果測定、リリース品質の監視、異常検知、計測のテストを、架空の習慣化アプリ「ツヅク」の場面で問う。統計の基礎は stats-basics が前提。資格試験には紐づかない。',
       '#3fb950',
       COALESCE((SELECT max(sort_order) FROM public.subjects), 0) + 1,
       true
WHERE NOT EXISTS (SELECT 1 FROM public.subjects WHERE slug = 'product-analytics');

INSERT INTO public.categories (subject_id, name, color, sort_order)
SELECT s.id, v.name, v.color, v.sort_order
FROM public.subjects s
JOIN (VALUES
  ('指標設計とKPIツリー', '#58a6ff', 0),
  ('イベント計測の設計', '#3fb950', 1),
  ('基本分析の型（ファネルとリテンション）', '#d2a8ff', 2),
  ('A/Bテストの設計', '#f0883e', 3),
  ('A/Bテストの読み方と落とし穴', '#ff7b72', 4),
  ('実験できないときの効果測定', '#a5d6ff', 5),
  ('リリース品質の監視', '#d29922', 6),
  ('異常検知とアラート設計', '#ffa198', 7),
  ('データ品質と計測のテスト', '#7ee787', 8)
) AS v(name, color, sort_order) ON s.slug = 'product-analytics'
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.subject_id = s.id AND c.name = v.name
);

COMMIT;
