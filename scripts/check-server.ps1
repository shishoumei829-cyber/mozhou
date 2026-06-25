try {
  $r = Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 4
  if ($r.StatusCode -eq 200 -and $r.Content -match 'id="root"') { exit 0 }
} catch {}
exit 1
