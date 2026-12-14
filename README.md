<p align="center">
  <img src="assets/logo.png" alt="MultiClientRagnarokEL Logo" width="180" />
</p>
<h1 align="center">MultiClientRagnarokEL</h1>
<p align="center">
  <b>Gerador 100% Client-Side de Scripts Multi-Client para Ragnarok M: Eternal Love (NA)</b><br/>
  <i>100% Client-Side Multi-Client Script Generator for Ragnarok M: Eternal Love (NA)</i><br/>
  <i>Generador 100% Client-Side de Scripts Multi-Cliente para Ragnarok M: Eternal Love (NA)</i>
</p>

<p align="center">
  <a href="https://cesarovies.github.io/MultiClientRagnarokEL/"><img src="https://img.shields.io/badge/Web_App-Live_Demo-238636?logo=githubpages&logoColor=white" alt="Live Demo" /></a>
  <a href="https://cesarovies.github.io/MultiClientRagnarokEL/llms.txt"><img src="https://img.shields.io/badge/AI_Context-llms.txt-388BFD?logo=openai&logoColor=white" alt="llms.txt" /></a>
  <img src="https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS%20%7C%20ESM-161B22?logo=html5&logoColor=E6EDF3" alt="Stack" />
  <img src="https://img.shields.io/badge/i18n-PT%20%7C%20EN%20%7C%20ES-06B6D4" alt="i18n" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License" /></a>
</p>

<p align="center">
  🌐 <a href="https://cesarovies.github.io/MultiClientRagnarokEL/"><strong>Abrir Gerador Web</strong></a> •
  🤖 <a href="https://cesarovies.github.io/MultiClientRagnarokEL/llms.txt"><strong>llms.txt (AI Index)</strong></a> •
  📄 <a href="https://cesarovies.github.io/MultiClientRagnarokEL/llms-full.txt"><strong>Documentação Técnica</strong></a>
</p>

---

## Sumário

1. [Visão Geral](#visão-geral)
2. [Arquitetura e Fluxo](#arquitetura-e-fluxo)
3. [Como Usar](#como-usar)
4. [Estrutura do Repositório](#estrutura-do-repositório)
5. [Testes Locais e Validação](#testes-locais-e-validação)
6. [CI/CD e Governança Gitflow](#cicd-e-governança-gitflow)

---

## Visão Geral

Ferramenta web estática (hospedada no **GitHub Pages**) que gera scripts `.bat` prontos e validados para abrir múltiplas instâncias simultâneas de **Ragnarok M: Eternal Love (NA)** no Windows 10/11, resolvendo:

- **Erro `url is wrong!` (`VersionConfig.xml`)**: define explicitamente o `WorkingDirectory` na raiz da instância e inicia `GameLauncher.exe` com elevação UAC.
- **Isolamento de Login / Sessão**: executa cada conta secundária em um usuário local dedicado do Windows (`HKCU` e `AppData` independentes).
- **Zero Duplicação de Disco (`mklink /J`)**: copia apenas arquivos leves (~90 MB) e subpastas de idioma/recursos, criando uma junção NTFS para a pasta pesada `ro_win_Data`.

> [!NOTE]
> **100% Client-Side:** Nenhum dado, caminho de pasta ou senha sai do seu navegador. Não há backend, analytics ou armazenamento de credenciais.

---

## Arquitetura e Fluxo

```mermaid
flowchart LR
    Web["Web App (GitHub Pages)<br/>100% Client-Side"] -->|Gera| Setup["1_Configurar_Instancia.bat<br/>(Executar como Admin)"]
    Web -->|Gera| Launch["2_Abrir_Ragnarok_usuario.bat<br/>(Atalho Diário)"]
    Orig["Pasta Principal<br/>ROLauncher + ro_win_Data"] -->|robocopy arquivos leves| Dest["Pasta da Instância<br/>ROLauncher(2)"]
    Orig -->|mklink /J ro_win_Data| Dest
    Setup -->|net user + SID S-1-5-32-544| WinUser["Usuário Windows Secundário<br/>(Administradores)"]
    Setup -->|icacls + schtasks| Dest
    Launch -->|schtasks /run ou runas| Game["GameLauncher.exe Elevado<br/>WorkingDirectory = Destino"]
```

---

## Como Usar

1. Acesse a página publicada no GitHub Pages e preencha usuário secundário, senha e pastas de origem/destino.
2. Clique em **Gerar Scripts** e baixe `1_Configurar_Instancia.bat` e `2_Abrir_Ragnarok_<usuario>.bat`.
3. **Obrigatório:** Faça login ao menos uma vez no usuário secundário do Windows para inicializar o perfil (`C:\Users\<usuario>` e registro `HKCU`).
4. Volte ao seu usuário principal e execute `1_Configurar_Instancia.bat` **como Administrador**.
5. Use `2_Abrir_Ragnarok_<usuario>.bat` no dia a dia para abrir a conta isolada.

> [!TIP]
> O grupo local de Administradores é resolvido automaticamente via SID universal `S-1-5-32-544`, funcionando em Windows em Português (`Administradores`), Inglês (`Administrators`) e Espanhol (`Administradores`).

> [!WARNING]
> Nunca use o botão direito "Excluir" do Explorer dentro de `ro_win_Data` na pasta vinculada sem remover a junção antes (`rmdir "DESTINO\ro_win_Data"`), para não afetar a pasta principal.

---

## Estrutura do Repositório

```text
MultiClientRagnarokEL/
├── .github/workflows/
│   ├── ci.yml              # Governança de PR + node --check + testes + JSON-LD
│   ├── pages.yml           # Build & deploy seguro (_site/) para GitHub Pages
│   └── sync-develop.yml    # Sincronização automática main -> develop
├── assets/
│   ├── logo.png            # Identidade visual principal (PNG alta resolução)
│   └── logo.svg            # Ícone vetorial (favicon SVG)
├── css/styles.css          # GitHub Dark Theme, Container Queries, :user-invalid, Popover
├── js/
│   ├── app.js              # Controlador UI, normalização/colagem de caminhos, clipboard e download
│   ├── generator.js        # Validação, escaping .bat/PowerShell, síntese e highlight XSS-safe
│   ├── i18n.js             # Dicionário centralizado PT-BR | EN-US | ES
│   ├── site-footer.js      # Web Component <site-footer>
│   ├── toast.js            # Notificações Popover API com fallback ARIA
│   └── validation.js       # Sincronia :user-invalid <-> aria-invalid e live region
├── tests/generator.test.mjs
├── index.html              # SEO, hreflang, OpenGraph, Schema.org JSON-LD, llms.txt links
├── llms.txt / llms-full.txt
├── robots.txt / sitemap.xml
├── CITATION.cff / LICENSE / .nojekyll
└── README.md
```

---

## Testes Locais e Validação

Requisitos: Node.js 20+.

```powershell
# Validar sintaxe de todos os módulos JS
Get-ChildItem js\*.js | ForEach-Object { node --check $_.FullName }

# Executar suíte de testes unitários
node --test tests/generator.test.mjs
```

Para testar no navegador localmente:

```powershell
npx serve .
```

---

## CI/CD e Governança Gitflow

- **`main`**: branch de produção publicada automaticamente no GitHub Pages via `.github/workflows/pages.yml` (somente arquivos públicos são copiados para `_site/`).
- **`develop`**: branch de integração contínua. PRs para `main` são aceitos exclusivamente a partir de `develop` (validado em `.github/workflows/ci.yml`).
- **`sync-develop.yml`**: sincroniza `main` de volta para `develop` após releases.
