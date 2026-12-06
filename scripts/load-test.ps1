<#
.SYNOPSIS
    Sends a burst of requests to the running application and reports the latency.

.DESCRIPTION
    A small load-test hook that needs no extra tooling. It logs in once, keeps the session
    cookie, and then sends the learning item list request many times, reporting the average,
    the fastest, and the slowest response.

    Run the application first (`laravel dev`), then:

        pwsh -File scripts/load-test.ps1 -Requests 50

.PARAMETER Requests
    How many list requests to send. The default is 25.

.PARAMETER Url
    The base URL of the application. The default is the local Herd site.

.PARAMETER Email
    The account to log in with. The default is the seeded administrator.

.PARAMETER Password
    The password of that account. The default is the seeded password.
#>
param(
    [int]$Requests = 25,
    [string]$Url = "http://learningrust.test",
    [string]$Email = "admin@acme.test",
    [string]$Password = "password"
)

$ErrorActionPreference = "Stop"

# The framework writes the CSRF token to the `XSRF-TOKEN` cookie and expects it back in the
# `X-XSRF-TOKEN` header, which is what the Inertia client does.
function Get-XsrfToken($session) {
    $cookie = $session.Cookies.GetCookies($Url) | Where-Object { $_.Name -eq "XSRF-TOKEN" }

    if (-not $cookie) {
        throw "The application did not set the XSRF-TOKEN cookie."
    }

    return [System.Uri]::UnescapeDataString($cookie.Value)
}

Write-Host "Logging in as $Email against $Url"

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-WebRequest -Uri "$Url/login" -WebSession $session -UseBasicParsing | Out-Null

$headers = @{ "X-XSRF-TOKEN" = Get-XsrfToken $session }
$body = @{ email = $Email; password = $Password }

Invoke-WebRequest -Uri "$Url/login" -Method POST -Body $body -Headers $headers -WebSession $session -UseBasicParsing -MaximumRedirection 5 | Out-Null

# The token changes with the session, so read the cookie again after logging in.
$headers = @{ "X-XSRF-TOKEN" = Get-XsrfToken $session }

Write-Host "Sending $Requests requests to $Url/learning-items"

$timings = @()

for ($index = 1; $index -le $Requests; $index++) {
    $watch = [System.Diagnostics.Stopwatch]::StartNew()
    Invoke-WebRequest -Uri "$Url/learning-items" -WebSession $session -UseBasicParsing | Out-Null
    $watch.Stop()
    $timings += $watch.Elapsed.TotalMilliseconds
}

$average = [math]::Round(($timings | Measure-Object -Average).Average, 2)
$fastest = [math]::Round(($timings | Measure-Object -Minimum).Minimum, 2)
$slowest = [math]::Round(($timings | Measure-Object -Maximum).Maximum, 2)

Write-Host ""
Write-Host "Requests : $Requests"
Write-Host "Average  : $average ms"
Write-Host "Fastest  : $fastest ms"
Write-Host "Slowest  : $slowest ms"
