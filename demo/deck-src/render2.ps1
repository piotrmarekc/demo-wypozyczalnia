param([string]$Deck, [string]$OutDir)
$was = @(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0
$pp = New-Object -ComObject PowerPoint.Application
New-Item -ItemType Directory -Force $OutDir | Out-Null
$pres = $pp.Presentations.Open($Deck, -1, 0, 0)
try {
  $i = 0
  foreach ($s in $pres.Slides) { $i++; $s.Export((Join-Path $OutDir ('slajd-{0:D2}.png' -f $i)), 'PNG', 1920, 1080) }
  "wyeksportowano $i slajdow"
} finally {
  $pres.Close()
  if (-not $was -and $pp.Presentations.Count -eq 0) { $pp.Quit(); 'PowerPoint zamkniety' } else { 'PowerPoint dzialal wczesniej lub ma inne prezentacje, zostawiony' }
}
