# File-only synthesis for the fictional example sentences. No device output, no learner text.
param([string]$OutDir,[string]$Ffmpeg=$env:FFBIN,[switch]$OnlyMissing)
$ErrorActionPreference='Stop'
if (!$Ffmpeg){$Ffmpeg='ffmpeg'}
if (!$OutDir){$OutDir=Join-Path $PSScriptRoot 'sound'}
$ChunkData=(Get-Content -LiteralPath (Join-Path $PSScriptRoot 'chunks.json') -Raw -Encoding UTF8|ConvertFrom-Json)
$Engine=New-Object -ComObject SAPI.SpVoice
$Token=New-Object -ComObject SAPI.SpObjectToken
$Token.SetId('HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech\Voices\Tokens\TTS_MS_ZH-CN_HUIHUI_11.0')
$Engine.Voice=$Token
$Engine.Rate=-1
foreach($Prop in $ChunkData.psobject.Properties){
  if ($Prop.Name -notmatch '^[a-zA-Z0-9]+$'){throw "Invalid example key"}
  $Export=Join-Path $OutDir ("phrase"+$Prop.Name+'.mp3')
  if($OnlyMissing -and (Test-Path -LiteralPath $Export)){continue}
  $Wav=Join-Path $env:TEMP ("zy-study-"+$Prop.Name+'.wav')
  $File=New-Object -ComObject SAPI.SpFileStream
  $File.Format.Type=18
  $File.Open($Wav,3,$false)
  try{
    $Engine.AudioOutputStream=$File
    if(!$Engine.AudioOutputStream){throw 'No file stream'}
    [void]$Engine.Speak([string]$Prop.Value[0],16)
  } finally {$File.Close()}
  & $Ffmpeg -loglevel error -nostdin -y -i $Wav -af 'adelay=100,apad=pad_len=2200' -ar 22050 -ac 1 -c:a libmp3lame -b:a 64k $Export
  if($LASTEXITCODE -ne 0 -or (Get-Item -LiteralPath $Export).Length -le 3100){throw 'Missing or short example clip'}
}
Write-Output ("Speech examples saved to files: "+@($ChunkData.psobject.Properties).Count)