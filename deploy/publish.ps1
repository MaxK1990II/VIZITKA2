param(
    [Parameter(Mandatory)][ValidatePattern('^[a-z][a-z0-9_-]*@[a-zA-Z0-9.-]+$')][string]$Destination,
    [Parameter(Mandatory)][string]$IdentityFile,
    [Parameter(Mandatory)][ValidatePattern('^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$')][string]$Domain
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Join-Path $PSScriptRoot '..')
if (!(Test-Path -LiteralPath $IdentityFile -PathType Leaf)) { throw 'Не найден файл ключа SSH.' }
if (git status --porcelain) { throw 'Зафиксируйте проверенную версию проекта в Git.' }
$revision = (git rev-parse HEAD).Trim()
$argsSsh = @('-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-i',$IdentityFile)
ssh @argsSsh $Destination 'free -m && df -h / && node -v && (systemctl is-active caddy || systemctl is-active nginx)'
$archive = Join-Path (Join-Path $PWD 'var') "$revision.tar.gz"
New-Item -ItemType Directory -Force (Split-Path $archive) | Out-Null
git archive --format=tar.gz "--output=$archive" $revision
$remoteTmp = (ssh @argsSsh $Destination 'mktemp -d /tmp/srez-release.XXXXXXXX').Trim()
if ($remoteTmp -notmatch '^/tmp/srez-release\.[a-zA-Z0-9]+$') { throw 'Неверный временный путь.' }
scp @argsSsh $archive "${Destination}:$remoteTmp/source.tgz"
$release = "/srv/srez/releases/$revision"
ssh @argsSsh $Destination "sudo mkdir -p $release && sudo tar -xzf $remoteTmp/source.tgz -C $release && cd $release && sudo env PORTAL_DOMAIN=$Domain bash deploy/release.sh"
