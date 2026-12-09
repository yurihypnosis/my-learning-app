BEGIN;

-- テストピラミッドの教科書（資格に紐づかない教養ドリル）。
-- sort_order は既存の最大値の次。問題の追加は別マイグレーション（00152〜）で行う。
INSERT INTO public.subjects (slug, name, description, color, sort_order, is_active)
SELECT 'test-pyramid',
       'テストピラミッドの教科書',
       'unit・component・API・e2e の各層が担保すべきものと、契約テスト・パラメタライズド・プロパティベースなど各手法の思想を問う教養ドリル。ツールの操作ではなく「なぜその層・その手法か」をシナリオで問う。資格試験には紐づかない。',
       '#d29922',
       COALESCE((SELECT max(sort_order) FROM public.subjects), 0) + 1,
       true
WHERE NOT EXISTS (SELECT 1 FROM public.subjects WHERE slug = 'test-pyramid');

INSERT INTO public.categories (subject_id, name, color, sort_order)
SELECT s.id, v.name, v.color, v.sort_order
FROM public.subjects s
JOIN (VALUES
  ('テストピラミッドと戦略の思想', '#58a6ff', 0),
  ('ユニットテストの設計', '#3fb950', 1),
  ('コンポーネントテストと統合テスト', '#d2a8ff', 2),
  ('APIテストの種類と思想', '#f0883e', 3),
  ('e2eテストの設計', '#ff7b72', 4),
  ('テストの品質と運用', '#a5d6ff', 5)
) AS v(name, color, sort_order) ON s.slug = 'test-pyramid'
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.subject_id = s.id AND c.name = v.name
);

COMMIT;
