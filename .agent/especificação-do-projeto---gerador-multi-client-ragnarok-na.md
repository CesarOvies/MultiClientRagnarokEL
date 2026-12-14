# Gerador de Scripts Multi-Client — Ragnarok M: Eternal Love (NA)

## 1. Contexto e Objetivo do Projeto

Este documento consolida todo o diagnóstico técnico levantado sobre a execução de múltiplas instâncias simultâneas do cliente PC de **Ragnarok M: Eternal Love (NA)** no Windows, bem como as especificações para a construção de uma aplicação web estática (hospedada no **GitHub Pages**) que automatiza a geração dos scripts `.bat` para o usuário final.

### Instruções para o Agente de Desenvolvimento (AGY IDE)

* **Skill Obrigatória:** Utilize a skill do Chrome `"modern-web-guidance"` localizada localmente em `C:\Users\cesar\Documents\Repos\modern-web-guidance` para guiar todas as decisões de arquitetura web, UI/UX, acessibilidade, performance e boas práticas modernas.
* **Hospedagem:** O projeto deve ser 100% estático (client-side), compatível com deploy direto no **GitHub Pages** (sem dependências de backend).
* **Interface e Interatividade:** Desenvolver uma página limpa, moderna e intuitiva com formulários claros, botões de ação (copiar script, baixar `.bat`, restaurar padrões) e feedback visual imediato.

---

## 2. Memória Técnica (Diagnóstico e Solução Validada)

Durante os testes para abrir múltiplas janelas do jogo no Windows, foram identificados e resolvidos os seguintes comportamentos do cliente:

### 2.1. Causa do Erro `url is wrong!` (`VersionConfig.xml`)

* **Sintoma:** Ao abrir `ro_win.exe` diretamente, a lista de servidores não carrega. Ao abrir `GameLauncher.exe` em uma pasta copiada sem contexto ou sem elevação, surge o pop-up: `url is wrong! url = http://na-cdn.ro.com/assets/Release/Release/pkgconfig/VersionConfig.xml`
* **Causa Raiz:**
  1. O `GameLauncher.exe` depende do **Diretório de Trabalho (`WorkingDirectory`)** apontando exatamente para a raiz onde estão os arquivos locais (`VersionConfig.xml`, `appVer.txt`, etc.). Ao usar `runas` sem definir o diretório de trabalho, o Windows herda `C:\Windows\System32` e o launcher falha.
  2. O launcher exige **privilégios de Administrador (elevação UAC)** para ler/gravar arquivos na pasta de instalação (especialmente dentro de `C:\Program Files (x86)\`).

### 2.2. Isolamento de Sessão / Login Salvo por Conta

* **Causa Raiz:** Múltiplas instâncias abertas no mesmo usuário do Windows compartilham o mesmo registro (`HKEY_CURRENT_USER`) e diretórios de perfil (`AppData\LocalLow` / `AppData\Roaming`), fazendo com que o segundo cliente sempre carregue o último login autenticado.
* **Solução:** Cada instância adicional deve ser executada sob uma **conta local dedicada do Windows** (ex.: `ragnarok2`, `ragnarok3`), pertencente ao grupo **Administradores**, com perfil já inicializado (ao menos um login prévio para criação de `C:\Users\<usuario>`).

### 2.3. Estrutura da Pasta do Jogo e Otimização de Espaço (`mklink /J`)

A pasta padrão de instalação (`C:\Program Files (x86)\XD\ROLauncher`) contém:

* **Arquivos leves na raiz (\~90 MB total):** `GameLauncher.exe`, `ro_win.exe`, `GameAssembly.dll`, `UnityPlayer.dll`, `baselib.dll`, `UnityCrashHandler64.exe`, `clientUninst.exe`, `uninst.exe`, `VersionConfig.xml`, `appVer.txt`, `Windowsbuildinfo.txt`.
* **Subpastas leves de suporte/idioma:** `download`, `en-US`, `es-ES`, `pt-BR`, `res`, `zh-CN`.
* **Subpasta pesada de dados Unity (vários GB):** `ro_win_Data`.

**Estratégia sem duplicação de disco:** Em vez de duplicar dezenas de gigabytes para cada conta, o script cria uma pasta leve para a nova instância copiando apenas os arquivos da raiz e as subpastas pequenas, e cria uma **Junção de Diretório (`mklink /J`)** apontando `ro_win_Data` para a instalação principal. Em seguida, concede **Controle Total (`icacls`)** na nova pasta para o usuário secundário do Windows.

---

## 3. Especificação Funcional da Página Web

### 3.1. Entradas do Usuário (Formulário)

A interface deve permitir que o usuário preencha ou selecione:

1. **Nome do Usuário do Windows (Secundário):** Campo de texto (ex.: `ragnarok2`). Deve incluir opção ou detecção/instrução para o nome do computador (`%COMPUTERNAME%` ou `NOME_PC\usuario`).
2. **Senha do Usuário do Windows:** Campo de senha (com botão de exibir/ocultar) para automatizar a configuração da conta/credencial no script ou tarefa agendada, acompanhado de um aviso de segurança claro informando que **todo o processamento ocorre localmente no navegador do usuário e nenhum dado é enviado para servidores externos**.
3. **Pasta Principal do Jogo (Origem):**
   * Valor padrão sugerido: `C:\Program Files (x86)\XD\ROLauncher`
   * Botão para selecionar pasta via navegador (usando File System Access API / `webkitdirectory` quando suportado) **e** campo de texto editável para colar o caminho completo do Windows (necessário porque navegadores web ocultam o caminho absoluto `C:\...` por segurança).
4. **Pasta da "Cópia" / Nova Instância (Destino):**
   * Valor padrão sugerido: `C:\Program Files (x86)\XD\ROLaucher(2)`
   * Botão de seleção + campo de texto editável para definir o caminho completo de destino.
5. **Opções Adicionais (Toggles / Checkboxes):**
   * Criar automaticamente o usuário local no Windows e adicioná-lo ao grupo `Administradores` (`net user` + `net localgroup Administradores`).
   * Configurar tarefa no **Agendador de Tarefas (`schtasks`)** com privilégios elevados para evitar prompts repetidos de UAC ao abrir o jogo.

### 3.2. Saídas Geradas (Scripts Prontos)

Ao clicar no botão **"Gerar Scripts"**, a página deve gerar e exibir em blocos com sintaxe destacada e botões de **"Copiar"** e **"Baixar .bat"**:

#### Arquivo 1: `1_Configurar_Instancia.bat` (Executar como Administrador)

Responsável por preparar o ambiente uma única vez:

```bat
@echo off
chcp 65001 >nul
set "ORIGEM={{CAMINHO_ORIGEM}}"
set "DESTINO={{CAMINHO_DESTINO}}"
set "USUARIO={{NOME_USUARIO}}"
set "SENHA={{SENHA_USUARIO}}"

:: (Opcional) Cria o usuario local e adiciona aos Administradores
net user "%USUARIO%" "%SENHA%" /add
net localgroup Administradores "%USUARIO%" /add

:: Cria a pasta de destino
if not exist "%DESTINO%" mkdir "%DESTINO%"

:: Copia apenas os arquivos soltos da raiz
robocopy "%ORIGEM%" "%DESTINO%" /LEV:1 /R:1 /W:1

:: Copia as subpastas pequenas de idioma e recursos
for %%D in (download en-US es-ES pt-BR res zh-CN) do (
    if exist "%ORIGEM%\%%D" robocopy "%ORIGEM%\%%D" "%DESTINO%\%%D" /E /R:1 /W:1
)

:: Cria a juncao simbolica para a pasta pesada ro_win_Data
if not exist "%DESTINO%\ro_win_Data" (
    mklink /J "%DESTINO%\ro_win_Data" "%ORIGEM%\ro_win_Data"
)

:: Concede Controle Total para o usuario secundario na nova pasta
icacls "%DESTINO%" /grant "%USUARIO%":(OI)(CI)F /T

:: Cria tarefa agendada elevada para abrir sem erro de URL e sem bloqueio de UAC
schtasks /create /tn "Ragnarok_%USUARIO%" /tr "\"%DESTINO%\GameLauncher.exe\"" /sc once /st 00:00 /ru "%COMPUTERNAME%\%USUARIO%" /rp "%SENHA%" /rl HIGHEST /f

echo.
echo Configuracao concluida com sucesso!
pause
```

#### Arquivo 2: `2_Abrir_Ragnarok_{{NOME_USUARIO}}.bat` (Atalho diário do jogador)

Responsável por iniciar o launcher elevado e isolado:

```bat
@echo off
:: Tenta executar via Tarefa Agendada (sem prompt de UAC) ou fallback via runas
schtasks /run /tn "Ragnarok_{{NOME_USUARIO}}" >nul 2>&1
if %errorlevel% neq 0 (
    runas /user:%COMPUTERNAME%\{{NOME_USUARIO}} /savecred "powershell -NoProfile -WindowStyle Hidden -Command \"Start-Process -FilePath '{{CAMINHO_DESTINO}}\GameLauncher.exe' -WorkingDirectory '{{CAMINHO_DESTINO}}' -Verb RunAs\""
)
```

*(Nota técnica para o frontend: garantir o escape adequado de caracteres especiais no `.bat`, como parênteses `()` e porcentagens `%` na senha do usuário).*

---

## 4. Checklist de Implementação no AGY IDE

* \[ \] Carregar e aplicar as diretrizes da skill `C:\Users\cesar\Documents\Repos\modern-web-guidance`.
* \[ \] Estruturar o projeto estático (HTML5, CSS moderno/responsivo, JavaScript modular sem dependências pesadas) pronto para GitHub Pages.
* \[ \] Implementar formulário com validação de caminhos Windows, tratamento de caracteres especiais em senhas `.bat` e aviso de privacidade client-side.
* \[ \] Implementar botões funcionais de **Gerar Script**, **Copiar para Área de Transferência** (com feedback visual) e **Baixar Arquivo `.bat`** (codificado adequadamente para Windows).
* \[ \] Incluir seção colapsável/passo a passo de "Como usar" explicando a necessidade do primeiro login no usuário secundário do Windows para inicialização do perfil.