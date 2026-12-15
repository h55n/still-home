# Offline narration for the radios and recovered notes. Run in PowerShell on Windows.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$lines = @(
  'Wren cottage? This is Ira. Take a can to the pump at Vale Oil.',
  'Under the canopy. Fill the can, then bring it back to your tank.',
  'Leave a ration on the tray. I can spare one brass fitting.',
  'See the red light on the bench? Brace that beam before eight.',
  'Even Pip will not go near the stove. The flue needs clearing.',
  'Dig by the seed packet. We will need those greens.',
  'Leave a light on the porch. I can barely see the step.',
  'Over here, by the yellow door. I need help with this bedding.',
  'Nell here. Got a bottle of clean water for the bakery?',
  'Hear that rattle? There are spare parts in the station office.',
  'Water is backing up under the road. Check the meadow drain.',
  'Two bells. The names are in the guest book at Bell Yard.',
  'Look east. The store kept a spare filter behind the grille.',
  'That crossing bell is stuck. Try the signal lever.',
  'Three lengths of good wood. Look for the torn freight label.',
  'Orchard End. Pick those last pods before the frost.',
  'Clean off the gauge. I need to know how high the water came.',
  'Three broken tones. The relay at North Works needs a fitting.',
  'The north tag is for grain. We only have one cart.',
  'The east tag is for cloth. We only have one cart.',
  'The west tag brings Ira home. We only have one cart.',
  'There is a loose page under the bell. Check the names again.',
  'Somebody scratched the date off that train order.',
  'See the white cloth? Check the high road before we send anyone.',
  'Read out the unanswered names. I am listening.',
  'Someone is at the door. Can we make up the spare cot?',
  'Last Span calling. Send them over the pass, or bring them home?',
  'One last knock. Where will you leave the key?'
)
$target = Join-Path (Split-Path $PSScriptRoot) 'src/catalog'
[void][IO.Directory]::CreateDirectory($target)
$voice = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
  $voice.SelectVoice('Microsoft Zira Desktop')
  $voice.Rate = 1
  for ($i=0; $i -lt $lines.Count; $i++) {
    $file = Join-Path $target ('voice_m{0:00}_01.wav' -f ($i+1))
    $voice.SetOutputToWaveFile($file)
    $voice.Speak($lines[$i])
    $voice.SetOutputToNull()
  }
} finally {
  $voice.Dispose()
}
python (Join-Path $PSScriptRoot 'sounds.py')
if ($LASTEXITCODE) {throw 'Sound rendering failed.'}
