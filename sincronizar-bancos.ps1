# Gestor financeiro: traz as movimentacoes dos seus bancos pelo Pluggy Passport (Open Finance, somente leitura).
# Cada usuario do Gestor tem as proprias chaves e a propria pasta.
# As chaves ficam criptografadas neste usuario do Windows, em %LOCALAPPDATA%\GestorFinanceiro. Nunca vao para o GitHub.
param([switch]$Configurar)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$api = 'https://api.pluggy.ai'
$pasta = $PSScriptRoot
$base = [Environment]::GetFolderPath('LocalApplicationData')
$dirCfg = Join-Path $base 'GestorFinanceiro'

# usuarios criados no Gestor; sem nenhum, usa a pasta principal
function Usuarios {
    $arq = Join-Path $pasta 'usuarios.json'
    if (-not (Test-Path $arq)) { return }
    foreach ($u in @(([IO.File]::ReadAllText($arq, [Text.Encoding]::UTF8) | ConvertFrom-Json).usuarios)) {
        if ($u -and [string]$u.id -cmatch '^u-[a-z0-9-]{1,40}$') { [pscustomobject]@{ Id = [string]$u.id; Nome = [string]$u.nome; Legado = [bool]$u.legado } }
    }
}
function ArqCfg($u) { if (-not $u -or $u.Legado) { Join-Path $dirCfg 'bancos.xml' } else { Join-Path $dirCfg "bancos-$($u.Id).xml" } }
function Destino($u) { if ($u) { Join-Path (Join-Path (Join-Path $pasta 'usuarios') $u.Id) 'extratos' } else { Join-Path $pasta 'extratos' } }
# o botao Sincronizar do Gestor pode pedir as chaves: vao cifradas para uma chave que so existe na pagina aberta
function Entregar($u) {
    $dir = Join-Path (Join-Path $pasta 'usuarios') $u.Id; $ped = Join-Path $dir 'pedido-chaves.json'
    if (-not (Test-Path $ped) -or -not (Test-Path (ArqCfg $u))) { return }
    try {
        $j = [IO.File]::ReadAllText($ped) | ConvertFrom-Json
        $b64 = { param($s) $s = $s.Replace('-', '+').Replace('_', '/'); while ($s.Length % 4) { $s += '=' }; , [Convert]::FromBase64String($s) }
        $p = New-Object Security.Cryptography.RSAParameters; $p.Modulus = & $b64 $j.n; $p.Exponent = & $b64 $j.e
        $rsa = New-Object Security.Cryptography.RSACryptoServiceProvider; $rsa.ImportParameters($p)
        $cifra = { param($s) [Convert]::ToBase64String($rsa.Encrypt([Text.Encoding]::UTF8.GetBytes([string]$s), $true)) }
        $cfg = Import-Clixml -Path (ArqCfg $u)
        $o = [ordered]@{ id = (& $cifra $cfg.Id); segredo = (& $cifra (Texto $cfg.Segredo)); itens = @(@($cfg.Itens) | ForEach-Object { & $cifra $_ }); fim = $true }
        [IO.File]::WriteAllText((Join-Path $dir 'chaves.tmp.json'), ([pscustomobject]$o | ConvertTo-Json -Compress))
        Remove-Item $ped -Force
        Write-Host "$($u.Nome): chaves entregues ao Gestor" -ForegroundColor Green
    } catch { Write-Host "$($u.Nome): falha ao entregar as chaves. $($_.Exception.Message)" -ForegroundColor Yellow }
}
function Escolher($us) {
    if ($us.Count -eq 1) { return $us[0] }
    Write-Host ''
    for ($i = 0; $i -lt $us.Count; $i++) { Write-Host ("  {0} = {1}" -f ($i + 1), $us[$i].Nome) }
    $r = (Read-Host 'Numero do usuario').Trim(); $n = 0
    if (-not [int]::TryParse($r, [ref]$n) -or $n -lt 1 -or $n -gt $us.Count) { throw 'Numero invalido.' }
    return $us[$n - 1]
}

function Texto([Security.SecureString]$s) { (New-Object Net.NetworkCredential('', $s)).Password }

function Chamar([string]$metodo, [string]$url, $corpo, [string]$chave) {
    $h = @{ Accept = 'application/json' }
    if ($chave) { $h['X-API-KEY'] = $chave }
    $p = @{ Uri = $url; Method = $metodo; Headers = $h; UseBasicParsing = $true; TimeoutSec = 60 }
    if ($corpo) { $p.Body = ($corpo | ConvertTo-Json -Compress); $p.ContentType = 'application/json' }
    $r = Invoke-WebRequest @p
    # le sempre como UTF-8, para nao estragar os acentos
    $m = $r.RawContentStream; $m.Position = 0
    (New-Object IO.StreamReader($m, [Text.Encoding]::UTF8)).ReadToEnd() | ConvertFrom-Json
}

function Dia($d) {
    if ($d -is [datetime]) { $s = $d.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'") } else { $s = [string]$d }
    # so a data (meia-noite em UTC): usa o proprio dia; com hora: passa para o horario de Brasilia
    if ($s -match '^\d{4}-\d\d-\d\d$' -or $s -match 'T00:00:00(\.0+)?Z$') { return $s.Substring(0, 10) }
    return [DateTimeOffset]::Parse($s, [Globalization.CultureInfo]::InvariantCulture).ToOffset([TimeSpan]::FromHours(-3)).ToString('yyyy-MM-dd')
}

# data e hora no horario de Brasilia
function Hora($d) {
    if ($d -is [datetime]) { $s = $d.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss'Z'") } else { $s = [string]$d }
    return [DateTimeOffset]::Parse($s, [Globalization.CultureInfo]::InvariantCulture).ToOffset([TimeSpan]::FromHours(-3)).ToString('yyyy-MM-ddTHH:mm')
}

function Configurar([string]$arqCfg, [string]$quem) {
    Write-Host ''
    Write-Host "Configurar bancos $quem" -ForegroundColor Magenta
    Write-Host '1. Entre em https://passport.pluggy.ai e conecte seus bancos na aba Carteira.'
    Write-Host '2. Em "Acesso via API", crie o acesso e marque os bancos.'
    Write-Host '3. Copie de la o Client ID, o Client Secret e o itemId de cada banco.'
    Write-Host ''
    $id = (Read-Host 'Client ID').Trim()
    $seg = Read-Host 'Client Secret (nao aparece ao colar)' -AsSecureString
    $itens = @((Read-Host 'itemId de cada banco, separados por virgula') -split '[,;\s]+' | Where-Object { $_ })
    if (-not $id -or $seg.Length -eq 0 -or $itens.Count -eq 0) { throw 'Faltou preencher algum campo.' }
    foreach ($i in $itens) { if ($i -notmatch '^[0-9a-fA-F-]{36}$') { throw "O itemId '$i' nao parece certo. Copie de novo do Passport." } }
    New-Item -ItemType Directory -Path $dirCfg -Force | Out-Null
    [pscustomobject]@{ Id = $id; Segredo = $seg; Itens = $itens } | Export-Clixml -Path $arqCfg -Force
    Write-Host 'Chaves guardadas com criptografia neste computador.' -ForegroundColor Green
}

function Sincronizar([string]$arqCfg, [string]$dir) {
    $cfg = Import-Clixml -Path $arqCfg

    Write-Host 'Entrando...'
    try { $k = (Chamar 'POST' "$api/auth" @{ clientId = $cfg.Id; clientSecret = (Texto $cfg.Segredo) }).apiKey }
    catch { throw 'O Pluggy nao aceitou as chaves, ou esta sem internet. Para trocar as chaves, rode de novo e aperte C.' }

    # do primeiro dia de dois meses atras ate hoje
    $de = (Get-Date -Day 1).AddMonths(-2).ToString('yyyy-MM-dd')
    $hoje = (Get-Date).ToString('yyyy-MM-dd')
    $contas = @(); $total = 0; $falhas = 0; $grupo = 0
    foreach ($item in @($cfg.Itens)) {
        $grupo++
        try {
            $nome = 'Banco'; $quando = ''; $velho = $false
            try {
                $x = Chamar 'GET' "$api/items/$item" $null $k
                if ($x.connector.name) { $nome = [string]$x.connector.name }
                if ($x.lastUpdatedAt) { $quando = Hora $x.lastUpdatedAt }
                # o banco pode nao ter atualizado os dados do cartao desta vez
                if ($x.statusDetail -and $x.statusDetail.creditCards -and $x.statusDetail.creditCards.isUpdated -eq $false) { $velho = $true }
            } catch { }
            foreach ($c in @((Chamar 'GET' "$api/accounts?itemId=$item" $null $k).results)) {
                if (-not $c) { continue }
                $rot = $nome; if ($nome -match 'pluggy|^Banco$' -and $c.name) { $rot = [string]$c.name }
                if ($c.type -eq 'CREDIT') { $rot = "$rot (cartao)"; if (@($contas | Where-Object { $_.conta -eq $rot }).Count -and [string]$c.number -match '(\d{4})$') { $rot = "$rot " + $Matches[1] } }
                $cartao = $c.type -eq 'CREDIT'
                # cartao: descobre a fatura de cada compra e busca tambem as parcelas que ainda vao cair
                $faturas = @{}; $totais = @()
                if ($cartao) { try { foreach ($b in @((Chamar 'GET' "$api/bills?accountId=$($c.id)" $null $k).results)) { if ($b.id -and $b.dueDate) { $fm = (Dia $b.dueDate).Substring(0, 7); $faturas[[string]$b.id] = $fm; if ($null -ne $b.totalAmount) { $totais += [pscustomobject]@{ f = $fm; total = [long][Math]::Round([decimal]$b.totalAmount * 100) } } } } } catch { } }
                # no cartao, busca tambem as parcelas dos proximos 5 anos, um ano por vez
                $trechos = @("dateFrom=$de&dateTo=$hoje")
                if ($cartao) {
                    $trechos = @("dateFrom=$de&dateTo=$((Get-Date).AddMonths(12).ToString('yyyy-MM-dd'))")
                    foreach ($a in 1..4) { $trechos += "dateFrom=$((Get-Date).AddMonths(12 * $a).AddDays(1).ToString('yyyy-MM-dd'))&dateTo=$((Get-Date).AddMonths(12 * $a + 12).ToString('yyyy-MM-dd'))" }
                }
                $movs = @(); $vistos = @{}; $nt = 0
                foreach ($trecho in $trechos) {
                $nt++; $q = "?accountId=$($c.id)&$trecho"; $achou = 0
                for ($n = 0; $q -and $n -lt 40; $n++) {
                    $r = Chamar 'GET' "$api/v2/transactions$q" $null $k
                    foreach ($t in @($r.results)) {
                        if (-not $t) { continue }
                        $achou++
                        if ($vistos.ContainsKey([string]$t.id)) { continue }
                        $vistos[[string]$t.id] = 1
                        if ($c.type -ne 'CREDIT' -and $t.status -eq 'PENDING') { continue }
                        $cc = $t.creditCardMetadata
                        $parcela = $cc -and [int]$cc.totalInstallments -gt 1 -and [int]$cc.installmentNumber -ge 1
                        $d = Dia $t.date; if ($d -gt $hoje -and -not $parcela) { continue }
                        $v = $t.amount; if ($null -ne $t.amountInAccountCurrency) { $v = $t.amountInAccountCurrency }
                        $v = [long][Math]::Round([Math]::Abs([decimal]$v) * 100)
                        if ($t.type -ne 'CREDIT') { $v = -$v }
                        $m = [ordered]@{ id = [string]$t.id; data = $d; desc = [string]$t.description; valor = $v }
                        # compra parcelada no cartao: parcela k de n
                        if ($parcela) { $m.k = [int]$cc.installmentNumber; $m.n = [int]$cc.totalInstallments }
                        if ($cartao) {
                            if ($t.status -eq 'PENDING') { $m.s = 'A' } elseif ($t.status -eq 'POSTED') { $m.s = 'F' }
                            if ($cc.billId -and $faturas.ContainsKey([string]$cc.billId)) { $m.f = $faturas[[string]$cc.billId] }
                            if ($d -gt $hoje) { $m.fut = 1 }
                        }
                        $movs += [pscustomobject]$m
                    }
                    $q = $r.next
                }
                if ($nt -gt 1 -and $achou -eq 0) { break }
                }
                $total += @($movs | Where-Object { -not $_.fut }).Count
                Write-Host ("  {0}: {1} movimentacoes" -f $rot, @($movs | Where-Object { -not $_.fut }).Count)
                $info = [ordered]@{ conta = $rot; grupo = $grupo; tipo = [string]$c.type; itens = @($movs) }
                if ($quando) { $info.atualizado = $quando }
                if ($cartao) {
                    if ($velho) { $info.velho = $true }
                    if ($totais.Count) { $info.faturas = @($totais) }
                    # limite usado: compras em aberto mais todas as parcelas que ainda vao cair
                    if ($null -ne $c.balance) { $info.usado = [long][Math]::Round([decimal]$c.balance * 100) }
                    elseif ($c.creditData -and $null -ne $c.creditData.creditLimit -and $null -ne $c.creditData.availableCreditLimit) { $info.usado = [long][Math]::Round(([decimal]$c.creditData.creditLimit - [decimal]$c.creditData.availableCreditLimit) * 100) }
                }
                if ($c.type -eq 'CREDIT' -and $c.creditData) {
                    if ($c.creditData.balanceDueDate) { $info.vence = [int](Dia $c.creditData.balanceDueDate).Substring(8, 2) }
                    if ($c.creditData.balanceCloseDate) { $info.fecha = [int](Dia $c.creditData.balanceCloseDate).Substring(8, 2) }
                    if ($c.creditData.creditLimit) { $info.limite = [long][Math]::Round([decimal]$c.creditData.creditLimit * 100) }
                }
                $contas += [pscustomobject]$info
            }
        } catch { $falhas++; Write-Host "  Um dos bancos nao respondeu: $($_.Exception.Message)" -ForegroundColor Yellow }
    }
    if ($contas.Count -eq 0) { throw 'Nenhuma conta encontrada. Confira no Passport se a autorizacao do banco ainda vale.' }

    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    $txt = [pscustomobject]@{ formato = 1; geradoEm = (Get-Date).ToString('s'); contas = @($contas) } | ConvertTo-Json -Depth 6 -Compress
    $tmp = Join-Path $dir 'bancos.tmp'
    [IO.File]::WriteAllText($tmp, $txt, (New-Object Text.UTF8Encoding($false)))
    Move-Item -Path $tmp -Destination (Join-Path $dir 'bancos.json') -Force
    Write-Host "Pronto! $total movimentacoes lidas." -ForegroundColor Green
    if ($falhas) { Write-Host 'Os bancos que falharam ficaram de fora desta vez.' -ForegroundColor Yellow }
}

try {
    Write-Host ''
    Write-Host 'Gestor financeiro - sincronizar bancos' -ForegroundColor Magenta
    $us = @(Usuarios)
    if ($us.Count -eq 0) {
        if ($Configurar -or -not (Test-Path (ArqCfg $null))) { Configurar (ArqCfg $null) '' }
        Sincronizar (ArqCfg $null) (Destino $null)
    } else {
        $alvo = @($us | Where-Object { Test-Path (ArqCfg $_) })
        if ($Configurar -or $alvo.Count -eq 0) { $u = Escolher $us; Configurar (ArqCfg $u) "- $($u.Nome)"; $alvo = @($u) }
        $erros = 0
        foreach ($u in $alvo) { Entregar $u }
        foreach ($u in $alvo) {
            Write-Host ''
            Write-Host $u.Nome -ForegroundColor Cyan
            # o erro de um usuario nao impede os outros
            try { Sincronizar (ArqCfg $u) (Destino $u) } catch { $erros++; Write-Host "  Erro: $($_.Exception.Message)" -ForegroundColor Red }
        }
        foreach ($u in $us) { if (-not (Test-Path (ArqCfg $u))) { Write-Host ''; Write-Host "$($u.Nome): bancos nao configurados (tecla C ao iniciar)" } }
        if ($erros) { exit 1 }
    }
}
catch {
    Write-Host ''
    Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Nada foi alterado no Gestor.' -ForegroundColor Red
    exit 1
}
