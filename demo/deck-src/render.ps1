param([string]$Deck, [string]$OutDir)
# Eksport slajdów do PNG przez PowerPoint COM. Nie zamyka PowerPointa, jeśli działał wcześniej.
$was = @(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0
$pp = New-Object -ComObject PowerPoint.Application
New-Item -ItemType Directory -Force $OutDir | Out-Null
Get-ChildItem $OutDir -Filter *.png -ErrorAction SilentlyContinue | Remove-Item -Force
$pres = $pp.Presentations.Open($Deck, -1, 0, 0)
try {
  $i = 0
  foreach ($s in $pres.Slides) { $i++; $s.Export((Join-Path $OutDir ('slajd-{0:D2}.png' -f $i)), 'PNG', 1920, 1080) }
  "wyeksportowano $i slajdów"
} finally {
  $pres.Close()
  if (-not $was) { $pp.Quit() } else { 'PowerPoint działał wcześniej, zostawiony' }
}
