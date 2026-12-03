$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$docPath = Join-Path $taskRoot 'outputs/clipmark-documentacao-academica.docx'
$pdfPath = Join-Path $taskRoot 'work/clipmark-word.pdf'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
 $doc = $word.Documents.Open($docPath, $false, $true)
 $doc.Repaginate()
 $doc.ExportAsFixedFormat($pdfPath, 17, $false, 0, 0, 1, 1, 0, $true, $true, 1, $true, $true, $false)
 $doc.Close(0)
 Write-Output 'PDF exportado pelo Word.'
} finally { $word.Quit() }
