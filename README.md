# Gestor financeiro

Controle de gastos, dashboards e empréstimos em um arquivo que abre no Chrome ou Edge.

- `gestor.html`: o programa pronto
- `versao.txt`: versão e sha256 do programa, lidos pelo `Atualizar Gestor.bat`
- `Sincronizar Bancos.bat` e `sincronizar-bancos.ps1`: trazem as movimentações dos bancos pelo Pluggy Passport. As chaves ficam criptografadas no computador, nunca aqui
- `versao-bancos.txt`: sha256 do sincronizador, para o atualizador saber quando trocar
- `fonte/`: código usado para gerar o programa

Cada usuário tem a própria pasta em `usuarios/<id>` (dados, backups e extratos) e as próprias chaves de banco.

Os dados financeiros nunca vêm para cá. Eles ficam só na pasta do computador.
