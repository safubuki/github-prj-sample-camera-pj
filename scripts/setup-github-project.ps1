# GitHub Projects（カンバン・Priority 項目・全 Issue 紐づけ）自動セットアップスクリプト
# 事前準備：gh auth refresh -s project

param(
  [string]$Owner = "safubuki",
  [string]$Repo = "github-prj-sample-camera-pj",
  [string]$ProjectTitle = "SnapLite Camera 開発プロジェクト（サンプル）"
)

$ErrorActionPreference = "Stop"

Write-Host "1. GitHub Project を作成中..." -ForegroundColor Cyan
$projJson = gh project create --owner $Owner --title $ProjectTitle --format json | ConvertFrom-Json
$projNum = $projJson.number
$projId  = $projJson.id
Write-Host "   作成完了: #$projNum ($($projJson.url))" -ForegroundColor Green

Write-Host "2. リポジトリへプロジェクトをリンク中..." -ForegroundColor Cyan
gh project link $projNum --owner $Owner --repo "$Owner/$Repo" | Out-Null

Write-Host "3. カスタム項目 Priority（P0〜P3）を作成中..." -ForegroundColor Cyan
gh project field-create $projNum --owner $Owner --name "Priority" --data-type "SINGLE_SELECT" --single-select-options "P0 最優先,P1 高,P2 中,P3 将来" | Out-Null

Write-Host "4. フィールド定義を取得中..." -ForegroundColor Cyan
$fields = (gh project field-list $projNum --owner $Owner --format json | ConvertFrom-Json).fields
$statusField = $fields | Where-Object { $_.name -eq "Status" }
$prioField   = $fields | Where-Object { $_.name -eq "Priority" }

$statusMap = @{}
foreach ($o in $statusField.options) { $statusMap[$o.name] = $o.id }
$prioMap = @{}
foreach ($o in $prioField.options) { $prioMap[$o.name] = $o.id }

Write-Host "5. 全 Issue（Open/Closed）をプロジェクトに追加して Status / Priority を設定中..." -ForegroundColor Cyan
$issues = gh issue list --repo "$Owner/$Repo" --state all --limit 50 --json number,url,state,title,labels | ConvertFrom-Json

foreach ($issue in $issues) {
  $item = gh project item-add $projNum --owner $Owner --url $issue.url --format json | ConvertFrom-Json
  $itemId = $item.id
  $labelNames = @($issue.labels | ForEach-Object { $_.name })

  $targetStatus = "Todo"
  if ($issue.state -eq "CLOSED") {
    $targetStatus = "Done"
  } elseif ($issue.title -match "前面|設定パネル|解像度") {
    $targetStatus = "In Progress"
  }

  $targetPrio = "P2 中"
  if ($labelNames -contains "future-backlog") {
    $targetPrio = "P3 将来"
  } elseif ($labelNames -contains "voice:customer" -and $issue.title -match "縦横比|不具合|バグ|崩れる") {
    $targetPrio = "P0 最優先"
  } elseif ($labelNames -contains "voice:customer") {
    $targetPrio = "P1 高"
  }

  if ($statusMap.ContainsKey($targetStatus)) {
    gh project item-edit --project-id $projId --id $itemId --field-id $statusField.id --single-select-option-id $statusMap[$targetStatus] | Out-Null
  }
  if ($prioMap.ContainsKey($targetPrio)) {
    gh project item-edit --project-id $projId --id $itemId --field-id $prioField.id --single-select-option-id $prioMap[$targetPrio] | Out-Null
  }
  Write-Host ("   #{0} [{1}] [{2}] {3}" -f $issue.number, $targetStatus, $targetPrio, $issue.title)
}

Write-Host "`n✅ セットアップ完了！ブラウザでプロジェクトを開いて Board / Roadmap / Insights をご確認ください:" -ForegroundColor Green
Write-Host $projJson.url -ForegroundColor Yellow
