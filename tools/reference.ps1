param([string]$Videos = "$HOME/Videos")
Set-Location (Split-Path $PSScriptRoot)
New-Item -ItemType Directory -Force -Path boards | Out-Null
$i = 0
foreach ($name in @('post-apploytic game.mp4','post.mp4')) {
  ffmpeg -loglevel error -y -i (Join-Path $Videos $name) -vf 'fps=4,scale=480:-2' -q:v 3 "boards/$i-%03d.jpg"
  if ($LASTEXITCODE) {throw 'Frame extraction failed'}
  $i++
}
python tools/boards.py
