BEGIN;

-- GCP Professional Machine Learning Engineer（試験ガイド 2026-06-01 版の6セクション）。
-- sort_order は既存の最大値の次。問題の追加は別マイグレーション（00150〜）で行う。
INSERT INTO public.subjects (slug, name, description, color, sort_order, is_active)
SELECT 'gcp-pmle',
       'GCP Professional Machine Learning Engineer',
       'Google Cloud 認定 Professional Machine Learning Engineer 対策の問題集。2026年6月版ガイドの6セクションに沿い、製品選択・ML実装・MLOps・監視を、制約を読んで選ぶシナリオ問題で問う。本番の再現ではなく学習用オリジナル。',
       '#188038',
       COALESCE((SELECT max(sort_order) FROM public.subjects), 0) + 1,
       true
WHERE NOT EXISTS (SELECT 1 FROM public.subjects WHERE slug = 'gcp-pmle');

INSERT INTO public.categories (subject_id, name, color, sort_order)
SELECT s.id, v.name, v.color, v.sort_order
FROM public.subjects s
JOIN (VALUES
  ('低コードAIソリューションの設計', '#58a6ff', 0),
  ('データとモデルの管理・チーム連携', '#3fb950', 1),
  ('プロトタイプのスケール', '#d2a8ff', 2),
  ('モデルのサービングとスケーリング', '#f0883e', 3),
  ('MLパイプラインの自動化とオーケストレーション', '#ff7b72', 4),
  ('AIソリューションの監視', '#a5d6ff', 5)
) AS v(name, color, sort_order) ON s.slug = 'gcp-pmle'
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.subject_id = s.id AND c.name = v.name
);

COMMIT;
