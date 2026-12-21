# Windows PowerShell 5.1: powershell -NoProfile -File synthesize.ps1 -Destination new_voice
param([Parameter(Mandatory=$true)][string]$Destination)
$ErrorActionPreference = 'Stop'
$target = [IO.Path]::GetFullPath($Destination)
[void][IO.Directory]::CreateDirectory($target)
$lines = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'voice_lines.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$voice = New-Object -ComObject SAPI.SpVoice
$token = New-Object -ComObject SAPI.SpObjectToken
$token.SetId('HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech\Voices\Tokens\TTS_MS_ZH-CN_HUIHUI_11.0')
$voice.Voice = $token
$voice.Rate = 0
foreach ($item in $lines.PSObject.Properties) {
    $path = Join-Path $target ($item.Name + '.wav')
    if (Test-Path -LiteralPath $path) { throw 'Choose a new, empty output folder.' }
    $stream = New-Object -ComObject SAPI.SpFileStream
    $stream.Format.Type = 18
    $stream.Open($path, 3, $false)
    try {
        $voice.AudioOutputStream = $stream
        [void]$voice.Speak([string]$item.Value)
    } finally {
        $stream.Close()
    }
    Write-Output ($item.Name + ' ' + (Get-Item -LiteralPath $path).Length + ' bytes')
}
