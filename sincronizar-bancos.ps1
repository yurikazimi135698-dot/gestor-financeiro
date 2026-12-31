# Gestor financeiro: traz as movimentacoes dos seus bancos pelo Pluggy Passport (Open Finance, somente leitura).
# As chaves ficam criptografadas neste usuario do Windows, em %LOCALAPPDATA%\GestorFinanceiro. Nunca vao para o GitHub.
param([switch]$Configurar)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$api = 'https://api.pluggy.ai'
$pasta = $PSScriptRoot
$base = [Environment]::GetFolderPath('LocalApplicationData')
$dirCfg = Join-Path $base 'GestorFinanceiro'
$arqCfg = Join-Path $dirCfg 'bancos.xml'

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

function Configurar {
    Write-Host ''
    Write-Host 'Configurar os bancos (so na primeira vez)' -ForegroundColor Magenta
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

try {
    Write-Host ''
    Write-Host 'Gestor financeiro - sincronizar bancos' -ForegroundColor Magenta
    if ($Configurar -or -not (Test-Path $arqCfg)) { Configurar }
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
                $faturas = @{}
                if ($cartao) { try { foreach ($b in @((Chamar 'GET' "$api/bills?accountId=$($c.id)" $null $k).results)) { if ($b.id -and $b.dueDate) { $faturas[[string]$b.id] = (Dia $b.dueDate).Substring(0, 7) } } } catch { } }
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

    $dir = Join-Path $pasta 'extratos'
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    $txt = [pscustomobject]@{ formato = 1; geradoEm = (Get-Date).ToString('s'); contas = @($contas) } | ConvertTo-Json -Depth 6 -Compress
    $tmp = Join-Path $dir 'bancos.tmp'
    [IO.File]::WriteAllText($tmp, $txt, (New-Object Text.UTF8Encoding($false)))
    Move-Item -Path $tmp -Destination (Join-Path $dir 'bancos.json') -Force
    Write-Host ''
    Write-Host "Pronto! $total movimentacoes lidas. Abra o Gestor: os cartoes se acertam sozinhos." -ForegroundColor Green
    if ($falhas) { Write-Host 'Os bancos que falharam ficaram de fora desta vez.' -ForegroundColor Yellow }
}
catch {
    Write-Host ''
    Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Nada foi alterado no Gestor.' -ForegroundColor Red
    exit 1
}
