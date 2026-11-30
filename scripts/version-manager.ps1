param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("snapshot", "rollback", "publish", "list")]
    [string]$Action,
    [string]$Version = "",
    [string]$Note = ""
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$VersionsDir = Join-Path $ProjectRoot "versions"
Set-Location $ProjectRoot

function Ensure-VersionsDir {
    if (-not (Test-Path $VersionsDir)) {
        New-Item -ItemType Directory -Path $VersionsDir | Out-Null
    }
}

function Get-NextVersion {
    Ensure-VersionsDir
    $tags = git tag -l "v*" 2>$null
    $maxMinor = 0
    foreach ($t in $tags) {
        if ($t -match "^v1\.(\d+)") {
            $m = [int]$Matches[1]
            if ($m -gt $maxMinor) { $maxMinor = $m }
        }
    }
    return "v1.$($maxMinor + 1)"
}

function Copy-ProjectSnapshot($TargetDir) {
    if (Test-Path $TargetDir) {
        throw "Target snapshot directory already exists: $TargetDir"
    }
    New-Item -ItemType Directory -Path $TargetDir | Out-Null
    $excludeDirs = @("node_modules", ".next", ".git", "versions", ".vercel")
    Get-ChildItem -Path $ProjectRoot -Force | Where-Object {
        $excludeDirs -notcontains $_.Name
    } | ForEach-Object {
        $dest = Join-Path $TargetDir $_.Name
        if ($_.PSIsContainer) {
            Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force
        } else {
            Copy-Item -Path $_.FullName -Destination $dest -Force
        }
    }
}

switch ($Action) {
    "list" {
        Write-Host "`n=== Git Tags ===" -ForegroundColor Cyan
        git tag -l --sort=-creatordate
        Write-Host "`n=== Local Snapshots (versions/) ===" -ForegroundColor Cyan
        Ensure-VersionsDir
        Get-ChildItem $VersionsDir -Directory | Sort-Object Name -Descending | ForEach-Object {
            $metaFile = Join-Path $_.FullName ".snapshot-meta.txt"
            $meta = if (Test-Path $metaFile) { (Get-Content $metaFile -First 1) } else { "" }
            Write-Host "  $($_.Name)  $meta"
        }
    }
    "snapshot" {
        Ensure-VersionsDir
        if (-not $Version) {
            $suggested = Get-NextVersion
            $inputVer = Read-Host "请输入版本号 (直接回车使用 $suggested)"
            $Version = if ($inputVer.Trim()) { $inputVer.Trim() } else { $suggested }
        }
        if (-not $Note) {
            $Note = Read-Host "请输入本版本改动说明"
        }
        $snapDir = Join-Path $VersionsDir $Version
        Copy-ProjectSnapshot $snapDir
        $meta = "Created: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') | Note: $Note"
        Set-Content -Path (Join-Path $snapDir ".snapshot-meta.txt") -Value $meta -Encoding UTF8

        git add -A
        $status = git status --porcelain
        if ($status) {
            git commit -m "chore(release): $Version - $Note"
        }
        $existingTag = git tag -l $Version
        if (-not $existingTag) {
            git tag -a $Version -m "$Note"
        }
        Write-Host "`n[OK] 版本快照 $Version 已创建并打好 Git Tag！" -ForegroundColor Green
    }
    "rollback" {
        Ensure-VersionsDir
        Write-Host "`n可用 Git Tags:" -ForegroundColor Cyan
        git tag -l --sort=-creatordate
        if (-not $Version) {
            $Version = Read-Host "`n请输入要回滚到的版本号/Tag (如 v1.0-prod 或 v1.1)"
        }
        $tagExists = git tag -l $Version
        if (-not $tagExists) {
            throw "未找到 Git Tag: $Version"
        }
        $confirm = Read-Host "确认回滚到 $Version ? 当前未提交修改将被保存为 stash (输入 YES 确认)"
        if ($confirm -ne "YES") {
            Write-Host "已取消回滚。" -ForegroundColor Yellow
            exit 0
        }
        $dirty = git status --porcelain
        if ($dirty) {
            git stash push -u -m "auto-backup-before-rollback-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        }
        git reset --hard $Version
        Write-Host "`n[OK] 已回滚到版本 $Version。如需同步到线上，请运行 3-推送发布(Vercel).bat (或 git push --force-with-lease)。" -ForegroundColor Green
    }
    "publish" {
        Write-Host "`n[1/3] 运行生产构建检查 (npm run build)..." -ForegroundColor Cyan
        npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "构建失败，已中止发布！"
        }
        Write-Host "`n[2/3] 检查 Git 状态..." -ForegroundColor Cyan
        $dirty = git status --porcelain
        if ($dirty) {
            $msg = Read-Host "检测到未提交改动，请输入提交说明 (留空则取消发布)"
            if (-not $msg.Trim()) {
                Write-Host "已取消发布。" -ForegroundColor Yellow
                exit 0
            }
            git add -A
            git commit -m $msg.Trim()
        }
        Write-Host "`n[3/3] 推送到 GitHub (触发 Vercel 自动部署到 www.ruware.fun)..." -ForegroundColor Cyan
        git push origin main --tags
        Write-Host "`n[OK] 推送完成！Vercel 将在 1-2 分钟内完成构建并上线到 https://www.ruware.fun" -ForegroundColor Green
    }
}
