# 在桌面创建「一键启动 TimeWalker」快捷方式
$desktop = [Environment]::GetFolderPath('Desktop')
$root = Split-Path $PSScriptRoot -Parent
if (-not (Test-Path (Join-Path $root 'package.json'))) {
  $root = 'C:\Users\SHIKIMORI\Desktop\TimeWalker'
}
$bat = Join-Path $root 'scripts\start-timewalker.bat'
$lnkPath = Join-Path $desktop '启动 TimeWalker.lnk'

$wsh = New-Object -ComObject WScript.Shell
$lnk = $wsh.CreateShortcut($lnkPath)
$lnk.TargetPath = $bat
$lnk.WorkingDirectory = $root
$lnk.WindowStyle = 7
$lnk.Description = '启动开发服务并打开 TimeWalker（探索附近）'
$icon = Join-Path $root 'dist\icon-512.png'
if (Test-Path $icon) { $lnk.IconLocation = "$icon,0" }
$lnk.Save()

Write-Host "已创建: $lnkPath"
