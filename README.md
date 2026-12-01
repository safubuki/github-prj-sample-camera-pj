# SnapLite Camera — GitHub Projects × Issues 実践サンプルプロジェクト

ブラウザだけで動く軽量 Web カメラアプリ **「SnapLite Camera」** を題材にした、**GitHub Projects / Issues / Milestones / PR 自動クローズ連携の実例リポジトリ** です。

このリポジトリは意図的に **「開発の途中（`v0.1` 完了・`v0.2` 開発中・`v0.3` 計画中）」** の状態で作られており、以下の実運用パターンをそのまま確認できます。

- **Issue Type（何の仕事か）**：`Feature` / `Bug` / `Task` をネイティブ Issue Type で統一
- **ラベル（誰からの声か 3 種のみ）**：`voice:customer`（お客様）／`voice:internal`（社内）／`voice:dev`（開発者）だけに絞り、カンバン上の視認性を最大化
- **Milestones（マイルストーン）**：`v0.1 基本撮影リリース`（100% 完了）／`v0.2 撮影体験・UI強化`（進行中）／`v0.3 将来機能`（未着手）
- **親子関係（Sub-issues）＆依存関係（`blocked by`）**：大きな機能だけ子 `Task` へ分割し、前提タスクを明示
- **PR 自動クローズ連動**：マージ済み PR の `Closes #番号` により Issue が自動で閉じた履歴 ＋ 現在レビュー待ちの Open PR

---

## ローカルで動かしてみる（ビルド不要・すぐ動きます）

1. `index.html` をブラウザ（Chrome / Edge 等）で開くか、ローカルサーバーで起動します：
   ```powershell
   npx serve .
   ```
2. カメラがない PC や権限を許可しない環境でも、画面上の **「🎨 デモ映像モード」** でシャッター撮影・グリッド・タイマー・ギャラリー保存をすべて体験できます。
3. 自動テストの実行（Node.js 標準テストランナーのみ・外部パッケージ不要）：
   ```powershell
   npm test
   ```

---

## 現在の開発状況（マイルストーン別）

| マイルストーン | 状況 | 主な内容 |
|---|---|---|
| **v0.1 基本撮影リリース** | ✅ 完了 | カメラ起動＆デモ映像、シャッター＆PNG保存、ギャラリー表示、三分割グリッド線 |
| **v0.2 撮影体験・UI強化** | 🚧 開発中 | 3秒セルフタイマー（完了）、ミラー反転＆カメラ切替（PR レビュー中）、設定パネル（親子 Issue で作業中）、不具合修正（顧客の声） |
| **v0.3 将来機能（フィルター・共有）** | 📋 計画中 | カラーフィルター、連写モード、ショートカット案内 |

---

## 公開 GitHub Projects ボード

- **[📋 SnapLite Camera 開発プロジェクト（GitHub Projects #3）](https://github.com/users/safubuki/projects/3)**
  - `Status`（`Backlog` / `Ready` / `In progress` / `In review` / `Done`）・`Priority`（`P0 最優先`〜`P3 将来`）・`Start date` / `Target date`・`Estimate`・週次 Status Update まで設定済みです。

（※同様のプロジェクトを CLI から再構築したい場合は `.\scripts\setup-github-project.ps1` も参考にできます。）
