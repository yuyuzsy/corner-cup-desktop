$ErrorActionPreference = 'Stop'
node (Join-Path $PSScriptRoot 'create-icon.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Unable to build Corner Cup icons' }
