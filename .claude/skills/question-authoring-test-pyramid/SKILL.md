---
name: question-authoring-test-pyramid
description: テストピラミッドの教養ドリル（slug test-pyramid、資格試験に紐づかない）に問題・解説を追加/修正するときのルール（unit/component/integration/API/e2eの層の責務、契約・パラメタライズド・プロパティベースなど手法の思想、6カテゴリ、第1弾50問の設計書）。「テストの問題を追加して」「テストピラミッドの問題集を作って」「契約テストの問題を足して」で使う。共通ルールは question-authoring スキルにある。
---

# テストピラミッド（自動化テストの層設計ドリル）

**先に `question-authoring`（共通ルール・適用手順）を読むこと。** 解説の書き方は `explanation-clarity` も参照。

## この問題集の性格

資格試験ではなく**教養ドリル**。読者は QA 6年のユウで、Playwright / Postman に強い。ツールの使い方は知っている前提で、**「どの層で何を担保するか」「その手法は何の問題を解くために生まれたか」という思想**を問う。

- ISTQB（`question-authoring-ctal-ta`）はテスト**技法の網羅**（同値分割・状態遷移など）。ここは**自動化テストの層設計**。同じ角度にしない
- 決め手は問題文の制約（チーム構成・変更頻度・失敗した時の影響・実行時間）に置く。「ツール名を知っていれば当たる」問題にしない
- 選択肢は「現場で実際に選ばれる、もっともらしい案」。誤答が自分の欠点を自白しない。正解を単独最長にしない

## 科目

| slug | 名前 | 状態 |
|---|---|---|
| `test-pyramid` | テストピラミッドの教科書（層の責務と手法の思想） | 第1弾（科目とカテゴリは `00151_create_test_pyramid.sql`） |

新しいセットは `test-pyramid-b` から。`examGroupKey` の対象は試験の slug だけなので、このドリルでは特に何もしなくてよい（試験の合格ライン表示は出ない）。

## source_ref

`test-pyramid-q<N>` — **ゼロ埋めしない**（`test-pyramid-q1`、第2弾は `test-pyramid-b-q1`）。

## カテゴリ名（完全一致で JOIN）

```
テストピラミッドと戦略の思想
ユニットテストの設計
コンポーネントテストと統合テスト
APIテストの種類と思想
e2eテストの設計
テストの品質と運用
```

50問の配分は 7 / 9 / 8 / 11 / 8 / 7。

## 解説の流儀

全問に `asked` / `why_asked` / `kid` / `terms` / `think` / `vs` / `opt` を入れる。

- `why_asked`: 「この考え方が無いと現場で何に困るか」。QA実務で見かける失敗（e2eだらけ、モックだらけ、カバレッジ目標の形骸化）に結びつける
- `think`: 「なぜその層・その手法が狙いを達成するか」の因果。コスト（速さ・安定性・原因の絞りやすさ）の言葉で通す
- `vs`: 隣接する手法との違い（stub と mock、契約とスキーマ検証、component と e2e など）
- `kid`: 1〜2文のやさしい言い換え。`eg`: 身近なたとえ（任意）
- `code` 列にテストコード（pytest / Jest / Playwright / Testing Library）を置く問題がある。コードは短く、**動くもの**にする。ライブラリのAPIは実在する名前だけを使う（`parametrize`、`test.each`、`getByRole`、`findBy`、`waitFor`、`expect(...).toBeVisible()` など）
- 図（`viz`）は `question-authoring-stats` の viz の節に従い、SVG を PNG にして目視確認する。**設計書で図が○の問題だけ**に付ける

## 事実確認

ツール固有の記述（Pact Broker / can-i-deploy、MSW、Testing Library の原則、Playwright の自動待機、ミューテーションテスト、Testcontainers）は公式ドキュメントで確認する。確認できなければ概念で書き、断定しない。
