$ErrorActionPreference = 'Stop'

$backendRoot = Split-Path $PSScriptRoot -Parent
$mysqlRoot = 'C:\Program Files\MySQL\MySQL Server 8.4'
$mysqlServer = Join-Path $mysqlRoot 'bin\mysqld.exe'
$mysqlConfig = Join-Path $backendRoot '.local-mysql\my.ini'

if (-not (Test-Path -LiteralPath $mysqlServer)) {
  throw "MySQL Server 8.4 is not installed at $mysqlRoot. Install it before starting the local backend."
}
if (-not (Test-Path -LiteralPath $mysqlConfig)) {
  throw "Local MySQL data is not initialized. Run npm run db:setup once after installing MySQL."
}

$databaseReady = $false
try {
  $client = [System.Net.Sockets.TcpClient]::new()
  $client.Connect('127.0.0.1', 3306)
  $databaseReady = $true
  $client.Dispose()
} catch {
  if ($client) { $client.Dispose() }
}

if (-not $databaseReady) {
  Start-Process -FilePath $mysqlServer -ArgumentList ('--defaults-file="' + $mysqlConfig + '"') -WorkingDirectory $mysqlRoot -WindowStyle Hidden | Out-Null
  for ($attempt = 0; $attempt -lt 20; $attempt += 1) {
    Start-Sleep -Milliseconds 500
    try {
      $client = [System.Net.Sockets.TcpClient]::new()
      $client.Connect('127.0.0.1', 3306)
      $databaseReady = $true
      $client.Dispose()
      break
    } catch {
      if ($client) { $client.Dispose() }
    }
  }
}

if (-not $databaseReady) {
  throw 'MySQL did not start on 127.0.0.1:3306. Check backend/.local-mysql/mysql-error.log.'
}

Write-Host 'MySQL is ready on 127.0.0.1:3306. Starting the Flacio API.'
npm run dev
