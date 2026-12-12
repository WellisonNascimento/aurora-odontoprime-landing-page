# Instala o necessario para rodar o assistente no Windows: WSL 2, Docker Desktop e cloudflared.
# Rode numa janela do PowerShell como administrador. O winget pede que voce aceite as licencas.
# Registro em: %TEMP%\aurora-instalacao.log

Start-Transcript -Path "$env:TEMP\aurora-instalacao.log" -Force | Out-Null

Write-Host "`n[1/4] Ativando recursos do Windows para o WSL 2..." -ForegroundColor Cyan
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

Write-Host "`n[2/4] Instalando/atualizando o WSL..." -ForegroundColor Cyan
winget install -e --id Microsoft.WSL --accept-source-agreements
wsl --update

Write-Host "`n[3/4] Instalando o Docker Desktop..." -ForegroundColor Cyan
winget install -e --id Docker.DockerDesktop --accept-source-agreements

Write-Host "`n[4/4] Instalando o cloudflared (tunel gratis)..." -ForegroundColor Cyan
winget install -e --id Cloudflare.cloudflared --accept-source-agreements

Write-Host "`nPronto. REINICIE o computador para concluir o WSL e o Docker." -ForegroundColor Green
Stop-Transcript | Out-Null
Read-Host "Pressione Enter para fechar"
