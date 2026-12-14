export const SUPPORTED_LANGS = ['pt-BR', 'en-US', 'es'];

const STORAGE_KEY = 'rom_mc_lang';

export const translations = {
  'pt-BR': {
    metaTitle: 'Multi-Client Ragnarok M: Eternal Love (NA) — Gerador de Scripts .bat',
    metaDescription: 'Gere scripts .bat seguros no navegador para abrir múltiplas contas simultâneas de Ragnarok M: Eternal Love (NA) no Windows sem duplicar ro_win_Data.',
    skipToContent: 'Pular para o conteúdo principal',
    appTitle: 'MultiClient Ragnarok M (NA)',
    appSubtitle: 'Gerador de Scripts .bat',
    githubLink: 'Repositório GitHub',
    langLabel: 'Idioma da interface',
    heroBadge: 'Windows 10/11 • mklink /J • Isolamento por Usuário',
    heroTitle: 'Execute Múltiplas Contas no Ragnarok M: Eternal Love (NA)',
    heroDesc: 'Gere scripts .bat prontos para isolar sessões por usuário do Windows, eliminar o erro "url is wrong!" e compartilhar ro_win_Data sem duplicar gigabytes no disco.',
    privacyTitle: '100% Client-Side & Privacidade Total:',
    privacyDesc: 'Todo o processamento ocorre localmente no seu navegador. Nenhuma senha, nome de usuário ou caminho de pasta é enviado a servidores externos ou salvo em armazenamento.',
    formHeading: 'Configuração da Instância',
    formSubtitle: 'Preencha os dados da conta secundária do Windows e os diretórios do jogo.',
    usernameLabel: 'Usuário secundário do Windows',
    usernameHint: 'Conta local dedicada (ex.: ragnarok2). Máx. 20 caracteres sem \\ / " [ ] : ; | = , + * ? < > @',
    usernameError: 'Informe um nome de usuário Windows válido (1 a 20 caracteres, sem símbolos proibidos).',
    computerNameLabel: 'Nome do computador (opcional)',
    computerNameHint: 'Deixe em branco para detectar automaticamente com %COMPUTERNAME%.',
    computerNamePlaceholder: 'Auto (%COMPUTERNAME%)',
    computerNameError: 'Use apenas letras, números e hífen (máx. 15 caracteres).',
    passwordLabel: 'Senha do usuário Windows',
    passwordHint: 'Usada apenas nos comandos locais net user e schtasks /rp. Aspas duplas (") não são permitidas.',
    passwordHintOptional: 'Opcional quando criar usuário e tarefa agendada estão desativados.',
    passwordPlaceholder: 'Digite a senha da conta Windows',
    passwordError: 'Informe a senha (obrigatória para criar usuário ou tarefa) sem aspas duplas (").',
    showPasswordLabel: 'Exibir senha',
    hidePasswordLabel: 'Ocultar senha',
    originLabel: 'Pasta principal do jogo (Origem)',
    originHint: 'Pasta de GameLauncher.exe e ro_win_Data. Dica: no Explorer use Ctrl+Shift+C (Copiar como caminho) e cole aqui; aspas são removidas automaticamente.',
    originPlaceholder: 'Ex.: C:\\Program Files (x86)\\XD\\ROLauncher (pasta com GameLauncher.exe)',
    originError: 'Informe um caminho Windows absoluto válido (ex.: C:\\Program Files (x86)\\XD\\ROLauncher).',
    destLabel: 'Pasta da nova instância (Destino)',
    destHint: 'Nova pasta leve para a junção mklink /J. Cole via Ctrl+Shift+C ou edite o caminho diretamente.',
    destPlaceholder: 'Ex.: C:\\Program Files (x86)\\XD\\ROLauncher(2) (pasta da nova instância)',
    destError: 'Informe um caminho Windows válido diferente da pasta de origem e fora de ro_win_Data.',
    pastePathBtn: 'Colar caminho',
    toastPasted: 'Caminho colado e normalizado.',
    toastPasteEmpty: 'Área de transferência vazia.',
    toastPasteDenied: 'Permissão negada para ler a área de transferência. Clique no campo e use Ctrl+V.',
    optionsLegend: 'Opções de Automação',
    optCreateUser: 'Criar usuário local no Windows e adicionar ao grupo Administradores',
    optCreateUserDesc: 'Executa net user /add e resolve o grupo Administradores via SID universal S-1-5-32-544.',
    optCreateTask: 'Configurar Agendador de Tarefas (schtasks /rl HIGHEST) para evitar UAC',
    optCreateTaskDesc: 'Cria a tarefa Ragnarok_<usuario> com WorkingDirectory correto e fallback via runas.',
    generateBtn: 'Gerar Scripts',
    resetBtn: 'Restaurar Padrões',
    scriptsHeading: 'Scripts .bat Gerados',
    scriptsSubtitle: 'Baixe ambos os arquivos codificados em UTF-8 (CRLF) prontos para Windows.',
    badgeAdmin: 'Executar como Administrador',
    badgeDaily: 'Atalho Diário',
    copyBtn: 'Copiar',
    copiedBtn: 'Copiado!',
    downloadBtn: 'Baixar .bat',
    toastGenerated: 'Scripts atualizados com sucesso.',
    toastCopied: 'Script "{file}" copiado para a área de transferência.',
    toastCopyFail: 'Não foi possível copiar automaticamente. Selecione o código e use Ctrl+C.',
    toastDownloaded: 'Download iniciado: {file}',
    toastReset: 'Valores padrão restaurados.',
    toastFormError: 'Corrija os campos destacados antes de gerar os scripts.',
    toastClose: 'Fechar notificação',
    toastRegionLabel: 'Notificações',
    howtoHeading: 'Como Usar & Solução de Problemas',
    expandAll: 'Expandir tudo',
    collapseAll: 'Recolher tudo',
    faq1Summary: '1. Obrigatório: Crie e faça o primeiro login no usuário secundário',
    faq1Body: 'O Windows só inicializa o diretório de perfil (C:\\Users\\<usuario>), AppData e o registro HKCU após o primeiro login interativo na conta. Se a opção "Criar usuário local" estiver marcada, rode primeiro o Script 1 como Administrador, entre uma vez no novo usuário pela tela de bloqueio do Windows, saia e retorne ao seu usuário principal.',
    faq2Summary: '2. Execute 1_Configurar_Instancia.bat como Administrador (uma única vez)',
    faq2Body: 'Clique com o botão direito em 1_Configurar_Instancia.bat e escolha "Executar como administrador". O script verifica elevação, copia apenas os binários da raiz (~90 MB) e subpastas pequenas, cria a junção mklink /J para ro_win_Data, aplica permissões icacls e registra a tarefa agendada.',
    faq3Summary: '3. Abra o cliente isolado pelo atalho diário 2_Abrir_Ragnarok_<usuario>.bat',
    faq3Body: 'Execute 2_Abrir_Ragnarok_<usuario>.bat normalmente (sem precisar clicar como Administrador). Ele aciona a tarefa agendada elevada; caso não exista ou falhe, recorre automaticamente ao comando runas com PowerShell Start-Process preservando WorkingDirectory.',
    faq4Summary: '4. Como o mklink /J economiza dezenas de gigabytes?',
    faq4Body: 'Em vez de duplicar a pasta pesada ro_win_Data, o NTFS cria uma Junção de Diretório apontando diretamente para ro_win_Data da instalação principal. As configurações de login e registro continuam 100% isoladas por usuário do Windows.',
    faq5Summary: '5. Por que ocorria o erro "url is wrong!" (VersionConfig.xml)?',
    faq5Body: 'Ao usar runas sem definir WorkingDirectory, o Windows herda C:\\Windows\\System32 e o GameLauncher.exe não encontra VersionConfig.xml nem appVer.txt locais. Além disso, pastas dentro de Program Files (x86) exigem elevação UAC. Os scripts gerados corrigem ambos os problemas.',
    faq6Summary: '6. Como remover uma instância com segurança sem apagar o jogo original?',
    faq6Body: 'ATENÇÃO: Nunca apague a pasta vinculada pelo Windows Explorer antes de desfazer a junção. Abra o Prompt de Comando como Administrador e execute rmdir "CAMINHO_DESTINO\\ro_win_Data" (que remove apenas o link simbólico sem tocar nos arquivos originais) e só então exclua o restante da pasta.',
    batAdminErr: 'ERRO: Execute este script como Administrador - clique direito e escolha Executar como administrador.',
    batCreatingUser: 'Criando usuario local e adicionando ao grupo Administradores...',
    batCopyingFiles: 'Copiando arquivos leves da raiz e subpastas...',
    batCreatingJunction: 'Criando juncao NTFS para ro_win_Data...',
    batApplyingPerms: 'Aplicando permissoes de controle total (icacls)...',
    batCreatingTask: 'Configurando tarefa agendada elevada (schtasks)...',
    batDone: 'Configuracao concluida com sucesso!',
    batLauncherCommentTask: 'Tenta executar via Tarefa Agendada (sem prompt de UAC) ou fallback via runas',
    batLauncherCommentRunas: 'Inicia GameLauncher.exe elevado com WorkingDirectory apontando para a instancia',
    footerAuthor: 'Desenvolvido por Cesar Ovies',
    footerPrivacy: 'Processamento 100% local no navegador',
    footerRepo: 'GitHub',
    footerLlms: 'llms.txt',
    footerLicense: 'Licença MIT'
  },
  'en-US': {
    metaTitle: 'Multi-Client Ragnarok M: Eternal Love (NA) — .bat Script Generator',
    metaDescription: 'Generate safe Windows .bat scripts locally in your browser to run multiple simultaneous Ragnarok M: Eternal Love (NA) instances without duplicating ro_win_Data.',
    skipToContent: 'Skip to main content',
    appTitle: 'MultiClient Ragnarok M (NA)',
    appSubtitle: '.bat Script Generator',
    githubLink: 'GitHub Repository',
    langLabel: 'Interface language',
    heroBadge: 'Windows 10/11 • mklink /J • User-Profile Isolation',
    heroTitle: 'Run Multiple Accounts in Ragnarok M: Eternal Love (NA)',
    heroDesc: 'Generate ready-to-use .bat scripts that isolate sessions per Windows user, fix the "url is wrong!" error, and share ro_win_Data without duplicating gigabytes on disk.',
    privacyTitle: '100% Client-Side & Zero Telemetry:',
    privacyDesc: 'All processing runs locally inside your browser. No passwords, usernames, or folder paths are ever sent to external servers or saved to storage.',
    formHeading: 'Instance Configuration',
    formSubtitle: 'Enter the secondary Windows account details and game folder paths.',
    usernameLabel: 'Secondary Windows username',
    usernameHint: 'Dedicated local account (e.g., ragnarok2). Max 20 chars without \\ / " [ ] : ; | = , + * ? < > @',
    usernameError: 'Enter a valid Windows username (1–20 characters, no forbidden symbols).',
    computerNameLabel: 'Computer name (optional)',
    computerNameHint: 'Leave blank to auto-detect via %COMPUTERNAME%.',
    computerNamePlaceholder: 'Auto (%COMPUTERNAME%)',
    computerNameError: 'Use only letters, numbers, and hyphens (max 15 characters).',
    passwordLabel: 'Windows user password',
    passwordHint: 'Used only locally in net user and schtasks /rp commands. Double quotes (") are not allowed.',
    passwordHintOptional: 'Optional when both user creation and scheduled task are disabled.',
    passwordPlaceholder: 'Enter the Windows account password',
    passwordError: 'Enter a password (required when creating user or task) without double quotes (").',
    showPasswordLabel: 'Show password',
    hidePasswordLabel: 'Hide password',
    originLabel: 'Main game folder (Source)',
    originHint: 'Folder with GameLauncher.exe and ro_win_Data. Tip: in Explorer press Ctrl+Shift+C (Copy as path) and paste here; quotes are stripped automatically.',
    originPlaceholder: 'e.g., C:\\Program Files (x86)\\XD\\ROLauncher (folder with GameLauncher.exe)',
    originError: 'Enter a valid absolute Windows path (e.g., C:\\Program Files (x86)\\XD\\ROLauncher).',
    destLabel: 'New instance folder (Destination)',
    destHint: 'Lightweight folder for the mklink /J junction. Paste via Ctrl+Shift+C or edit the path directly.',
    destPlaceholder: 'e.g., C:\\Program Files (x86)\\XD\\ROLauncher(2) (new instance folder)',
    destError: 'Enter a valid Windows path different from the source folder and outside ro_win_Data.',
    pastePathBtn: 'Paste path',
    toastPasted: 'Path pasted and normalized.',
    toastPasteEmpty: 'Clipboard is empty.',
    toastPasteDenied: 'Clipboard read permission denied. Click the field and press Ctrl+V.',
    optionsLegend: 'Automation Options',
    optCreateUser: 'Create local Windows user and add it to the Administrators group',
    optCreateUserDesc: 'Runs net user /add and resolves the localized Administrators group via universal SID S-1-5-32-544.',
    optCreateTask: 'Configure Task Scheduler (schtasks /rl HIGHEST) to skip UAC prompts',
    optCreateTaskDesc: 'Creates task Ragnarok_<username> with proper WorkingDirectory and runas fallback.',
    generateBtn: 'Generate Scripts',
    resetBtn: 'Reset Defaults',
    scriptsHeading: 'Generated .bat Scripts',
    scriptsSubtitle: 'Download both UTF-8 (CRLF) files ready for Windows execution.',
    badgeAdmin: 'Run as Administrator',
    badgeDaily: 'Daily Shortcut',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    downloadBtn: 'Download .bat',
    toastGenerated: 'Scripts updated successfully.',
    toastCopied: 'Script "{file}" copied to clipboard.',
    toastCopyFail: 'Could not copy automatically. Select the code and press Ctrl+C.',
    toastDownloaded: 'Download started: {file}',
    toastReset: 'Default settings restored.',
    toastFormError: 'Fix the highlighted fields before generating scripts.',
    toastClose: 'Dismiss notification',
    toastRegionLabel: 'Notifications',
    howtoHeading: 'How to Use & Troubleshooting',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    faq1Summary: '1. Mandatory: Create and sign in once to the secondary Windows user',
    faq1Body: 'Windows only initializes the profile directory (C:\\Users\\<user>), AppData, and the HKCU registry hive after the first interactive sign-in. If "Create local user" is checked, run Script 1 as Administrator first, sign in once to the new user from the Windows lock screen, then sign back into your main account.',
    faq2Summary: '2. Run 1_Configurar_Instancia.bat as Administrator (one-time setup)',
    faq2Body: 'Right-click 1_Configurar_Instancia.bat and choose "Run as administrator". The script checks elevation, copies only lightweight root binaries (~90 MB) and language folders, creates the mklink /J junction for ro_win_Data, sets icacls permissions, and registers the scheduled task.',
    faq3Summary: '3. Launch the isolated client daily via 2_Abrir_Ragnarok_<user>.bat',
    faq3Body: 'Double-click 2_Abrir_Ragnarok_<user>.bat normally. It triggers the elevated scheduled task; if missing or unavailable, it automatically falls back to runas with PowerShell Start-Process preserving WorkingDirectory.',
    faq4Summary: '4. How does mklink /J save tens of gigabytes?',
    faq4Body: 'Instead of duplicating the multi-GB ro_win_Data directory, NTFS creates a Directory Junction pointing directly to the main installation\'s ro_win_Data. Login credentials and registry settings remain 100% isolated per Windows account.',
    faq5Summary: '5. Why did the "url is wrong!" (VersionConfig.xml) error happen?',
    faq5Body: 'Running runas without an explicit WorkingDirectory inherits C:\\Windows\\System32, so GameLauncher.exe cannot read local VersionConfig.xml or appVer.txt. Folders inside Program Files (x86) also require UAC elevation. The generated scripts solve both.',
    faq6Summary: '6. How to safely remove an instance without deleting original game files?',
    faq6Body: 'WARNING: Never delete the linked folder in Windows Explorer before removing the junction. Open Command Prompt as Administrator, run rmdir "DEST_PATH\\ro_win_Data" (removes only the junction link without touching original data), then delete the remaining folder.',
    batAdminErr: 'ERROR: Please run this script as Administrator - right-click and choose Run as administrator.',
    batCreatingUser: 'Creating local user and adding to Administrators group...',
    batCopyingFiles: 'Copying lightweight root files and subfolders...',
    batCreatingJunction: 'Creating NTFS junction for ro_win_Data...',
    batApplyingPerms: 'Granting full control permissions (icacls)...',
    batCreatingTask: 'Configuring elevated scheduled task (schtasks)...',
    batDone: 'Setup completed successfully!',
    batLauncherCommentTask: 'Attempts execution via Scheduled Task (no UAC prompt) or falls back to runas',
    batLauncherCommentRunas: 'Launches elevated GameLauncher.exe with WorkingDirectory set to the instance root',
    footerAuthor: 'Built by Cesar Ovies',
    footerPrivacy: '100% client-side browser processing',
    footerRepo: 'GitHub',
    footerLlms: 'llms.txt',
    footerLicense: 'MIT License'
  },
  es: {
    metaTitle: 'Multi-Client Ragnarok M: Eternal Love (NA) — Generador de Scripts .bat',
    metaDescription: 'Genera scripts .bat seguros en tu navegador para abrir múltiples cuentas simultáneas de Ragnarok M: Eternal Love (NA) en Windows sin duplicar ro_win_Data.',
    skipToContent: 'Ir al contenido principal',
    appTitle: 'MultiClient Ragnarok M (NA)',
    appSubtitle: 'Generador de Scripts .bat',
    githubLink: 'Repositorio GitHub',
    langLabel: 'Idioma de la interfaz',
    heroBadge: 'Windows 10/11 • mklink /J • Aislamiento por Usuario',
    heroTitle: 'Ejecuta Múltiples Cuentas en Ragnarok M: Eternal Love (NA)',
    heroDesc: 'Genera scripts .bat listos para aislar sesiones por usuario de Windows, eliminar el error "url is wrong!" y compartir ro_win_Data sin duplicar gigabytes en disco.',
    privacyTitle: '100% Client-Side y Privacidad Total:',
    privacyDesc: 'Todo el procesamiento ocurre localmente en tu navegador. Ninguna contraseña, usuario o ruta de carpeta se envía a servidores externos ni se guarda en almacenamiento.',
    formHeading: 'Configuración de la Instancia',
    formSubtitle: 'Completa los datos de la cuenta secundaria de Windows y las rutas del juego.',
    usernameLabel: 'Usuario secundario de Windows',
    usernameHint: 'Cuenta local dedicada (ej.: ragnarok2). Máx. 20 caracteres sin \\ / " [ ] : ; | = , + * ? < > @',
    usernameError: 'Ingresa un nombre de usuario de Windows válido (1 a 20 caracteres, sin símbolos prohibidos).',
    computerNameLabel: 'Nombre del equipo (opcional)',
    computerNameHint: 'Déjalo vacío para detectar automáticamente con %COMPUTERNAME%.',
    computerNamePlaceholder: 'Auto (%COMPUTERNAME%)',
    computerNameError: 'Usa solo letras, números y guiones (máx. 15 caracteres).',
    passwordLabel: 'Contraseña del usuario Windows',
    passwordHint: 'Usada solo localmente en net user y schtasks /rp. No se permiten comillas dobles (").',
    passwordHintOptional: 'Opcional cuando la creación de usuario y la tarea programada están desactivadas.',
    passwordPlaceholder: 'Ingresa la contraseña de la cuenta Windows',
    passwordError: 'Ingresa una contraseña (obligatoria para crear usuario o tarea) sin comillas dobles (").',
    showPasswordLabel: 'Mostrar contraseña',
    hidePasswordLabel: 'Ocultar contraseña',
    originLabel: 'Carpeta principal del juego (Origen)',
    originHint: 'Carpeta con GameLauncher.exe y ro_win_Data. Consejo: en el Explorador usa Ctrl+Shift+C (Copiar como ruta) y pega aquí; las comillas se quitan automáticamente.',
    originPlaceholder: 'Ej.: C:\\Program Files (x86)\\XD\\ROLauncher (carpeta con GameLauncher.exe)',
    originError: 'Ingresa una ruta absoluta de Windows válida (ej.: C:\\Program Files (x86)\\XD\\ROLauncher).',
    destLabel: 'Carpeta de la nueva instancia (Destino)',
    destHint: 'Nueva carpeta ligera para la unión mklink /J. Pega con Ctrl+Shift+C o edita la ruta directamente.',
    destPlaceholder: 'Ej.: C:\\Program Files (x86)\\XD\\ROLauncher(2) (carpeta de la nueva instancia)',
    destError: 'Ingresa una ruta de Windows válida distinta al origen y fuera de ro_win_Data.',
    pastePathBtn: 'Pegar ruta',
    toastPasted: 'Ruta pegada y normalizada.',
    toastPasteEmpty: 'El portapapeles está vacío.',
    toastPasteDenied: 'Permiso denegado para leer el portapapeles. Haz clic en el campo y usa Ctrl+V.',
    optionsLegend: 'Opciones de Automatización',
    optCreateUser: 'Crear usuario local en Windows y agregarlo al grupo Administradores',
    optCreateUserDesc: 'Ejecuta net user /add y resuelve el grupo Administradores mediante el SID universal S-1-5-32-544.',
    optCreateTask: 'Configurar Programador de Tareas (schtasks /rl HIGHEST) para evitar UAC',
    optCreateTaskDesc: 'Crea la tarea Ragnarok_<usuario> con WorkingDirectory correcto y respaldo vía runas.',
    generateBtn: 'Generar Scripts',
    resetBtn: 'Restaurar Valores',
    scriptsHeading: 'Scripts .bat Generados',
    scriptsSubtitle: 'Descarga ambos archivos codificados en UTF-8 (CRLF) listos para Windows.',
    badgeAdmin: 'Ejecutar como Administrador',
    badgeDaily: 'Acceso Diario',
    copyBtn: 'Copiar',
    copiedBtn: '¡Copiado!',
    downloadBtn: 'Descargar .bat',
    toastGenerated: 'Scripts actualizados correctamente.',
    toastCopied: 'Script "{file}" copiado al portapapeles.',
    toastCopyFail: 'No se pudo copiar automáticamente. Selecciona el código y usa Ctrl+C.',
    toastDownloaded: 'Descarga iniciada: {file}',
    toastReset: 'Valores predeterminados restaurados.',
    toastFormError: 'Corrige los campos resaltados antes de generar los scripts.',
    toastClose: 'Cerrar notificación',
    toastRegionLabel: 'Notificaciones',
    howtoHeading: 'Cómo Usar y Solución de Problemas',
    expandAll: 'Expandir todo',
    collapseAll: 'Contraer todo',
    faq1Summary: '1. Obligatorio: Crea e inicia sesión una vez en el usuario secundario',
    faq1Body: 'Windows solo inicializa la carpeta de perfil (C:\\Users\\<usuario>), AppData y el registro HKCU tras el primer inicio de sesión interactivo. Si "Crear usuario local" está marcado, ejecuta primero el Script 1 como Administrador, inicia sesión una vez en el nuevo usuario desde la pantalla de bloqueo y vuelve a tu cuenta principal.',
    faq2Summary: '2. Ejecuta 1_Configurar_Instancia.bat como Administrador (una sola vez)',
    faq2Body: 'Haz clic derecho en 1_Configurar_Instancia.bat y elige "Ejecutar como administrador". El script verifica elevación, copia solo los binarios ligeros (~90 MB) y subcarpetas pequeñas, crea la unión mklink /J para ro_win_Data, asigna permisos icacls y registra la tarea programada.',
    faq3Summary: '3. Abre el cliente aislado diariamente con 2_Abrir_Ragnarok_<usuario>.bat',
    faq3Body: 'Ejecuta 2_Abrir_Ragnarok_<usuario>.bat normalmente. Activa la tarea programada elevada; si no existe o falla, recurre automáticamente a runas con PowerShell Start-Process conservando WorkingDirectory.',
    faq4Summary: '4. ¿Cómo ahorra decenas de gigabytes mklink /J?',
    faq4Body: 'En lugar de duplicar la carpeta pesada ro_win_Data, NTFS crea una Unión de Directorio que apunta directamente a ro_win_Data de la instalación principal. Los inicios de sesión y el registro quedan 100% aislados por cuenta de Windows.',
    faq5Summary: '5. ¿Por qué ocurría el error "url is wrong!" (VersionConfig.xml)?',
    faq5Body: 'Al usar runas sin definir WorkingDirectory, Windows hereda C:\\Windows\\System32 y GameLauncher.exe no encuentra VersionConfig.xml ni appVer.txt locales. Además, Program Files (x86) exige elevación UAC. Los scripts generados resuelven ambos problemas.',
    faq6Summary: '6. ¿Cómo eliminar una instancia sin borrar los archivos originales del juego?',
    faq6Body: 'ADVERTENCIA: Nunca elimines la carpeta vinculada desde el Explorador de Windows antes de quitar la unión. Abre el Símbolo del sistema como Administrador, ejecuta rmdir "RUTA_DESTINO\\ro_win_Data" (elimina solo el enlace sin tocar los datos originales) y luego borra el resto de la carpeta.',
    batAdminErr: 'ERROR: Ejecuta este script como Administrador - clic derecho y elige Ejecutar como administrador.',
    batCreatingUser: 'Creando usuario local y agregando al grupo Administradores...',
    batCopyingFiles: 'Copiando archivos ligeros de la raiz y subcarpetas...',
    batCreatingJunction: 'Creando union NTFS para ro_win_Data...',
    batApplyingPerms: 'Aplicando permisos de control total (icacls)...',
    batCreatingTask: 'Configurando tarea programada elevada (schtasks)...',
    batDone: 'Configuracion completada con exito!',
    batLauncherCommentTask: 'Intenta ejecutar via Tarea Programada (sin aviso UAC) o respaldo via runas',
    batLauncherCommentRunas: 'Inicia GameLauncher.exe elevado con WorkingDirectory apuntando a la instancia',
    footerAuthor: 'Desarrollado por Cesar Ovies',
    footerPrivacy: 'Procesamiento 100% local en el navegador',
    footerRepo: 'GitHub',
    footerLlms: 'llms.txt',
    footerLicense: 'Licencia MIT'
  }
};

let currentLang = 'pt-BR';

export function getInitialLanguage() {
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      currentLang = saved;
      return currentLang;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  const navLang = globalThis.navigator?.language || '';
  if (navLang.startsWith('en')) {
    currentLang = 'en-US';
  } else if (navLang.startsWith('es')) {
    currentLang = 'es';
  } else {
    currentLang = 'pt-BR';
  }
  return currentLang;
}

export function getCurrentLanguage() {
  return currentLang;
}

export function setLanguage(lang) {
  currentLang = SUPPORTED_LANGS.includes(lang) ? lang : 'pt-BR';
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, currentLang);
  } catch {
    // Ignore storage access errors
  }
  return currentLang;
}

export function t(key, params = null, lang = currentLang) {
  const dict = translations[lang] || translations['pt-BR'];
  let value = dict[key] ?? translations['pt-BR'][key] ?? key;
  if (params) {
    for (const [paramKey, paramVal] of Object.entries(params)) {
      value = value.replaceAll(`{${paramKey}}`, String(paramVal));
    }
  }
  return value;
}

export function applyTranslations(root = document, lang = currentLang) {
  if (!root) return;

  if (root === document) {
    document.documentElement.lang = lang;
    document.title = t('metaTitle', null, lang);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('metaDescription', null, lang));
  }

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, null, lang);
  });

  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key, null, lang));
  });

  root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (key) el.setAttribute('aria-label', t(key, null, lang));
  });

  const footer = root.querySelector?.('site-footer');
  if (footer) {
    footer.setAttribute('lang', lang);
  }
}
