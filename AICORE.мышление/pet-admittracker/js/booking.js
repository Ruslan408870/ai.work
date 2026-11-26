
$utf8 = New-Object System.Text.UTF8Encoding($false)
$html = [System.IO.File]::ReadAllText("$PWD\index.html", $utf8)
if ($html -notmatch 'js/booking.js') {
    $html = $html.Replace('<script src="js/main.js" defer></script>', '<script src="js/booking.js" defer></script>' + "`n    " + '<script src="js/main.js" defer></script>')
    [System.IO.File]::WriteAllText("$PWD\index.html", $html, $utf8)
}
Select-String -Path index.html -Pattern "js/"