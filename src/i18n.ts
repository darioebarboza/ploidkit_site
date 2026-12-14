// The site in two languages: English at /, Spanish at /es/, with the same
// paths below. A page takes its words from ui[lang]; the guide, the
// changelog and the license come from src/content.
export type Lang = 'en' | 'es';

export const LANGS: Lang[] = ['en', 'es'];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', es: 'Español' };

// The key the language switch and the head script share (see Base.astro).
export const LANG_KEY = 'ploidkit-lang';

// path without its language: /es/guide/ -> /guide/.
export function unlocalize(path: string): string {
  return path === '/es' || path.startsWith('/es/') ? path.slice(3) || '/' : path;
}

// path in lang: localize('es', '/guide/') -> /es/guide/.
export function localize(lang: Lang, path: string): string {
  const bare = unlocalize(path);
  return lang === 'en' ? bare : `/es${bare}`;
}

export function langOf(path: string): Lang {
  return path === '/es' || path.startsWith('/es/') ? 'es' : 'en';
}

interface Step {
  stage: string;
  skills: string[];
  text: string;
}

const skills = {
  explore: ['/ploid:explore-market', '/ploid:explore-solutions', '/ploid:explore-tech'],
  define: ['/ploid:product-define'],
  design: ['/ploid:ux-create', '/ploid:ux-evolve'],
  architect: ['/ploid:arch-define'],
  plan: ['/ploid:roadmap-plan', '/ploid:feature-plan'],
  build: ['/ploid:feature-dev', '/ploid:task-dev'],
  verify: ['/ploid:feature-test'],
  ship: ['/ploid:project-integrate', '/ploid:project-publish'],
};

const en = {
  title: 'Ploidkit: a development methodology for Claude Code',
  description:
    'Ploidkit is an AI-assisted development methodology for Claude Code: one person in control, agents doing the research, design, code, tests and documentation.',
  skip: 'Skip to content',
  home: 'Ploidkit, home',
  nav: { label: 'Main', guide: 'Guide', download: 'Download', changelog: 'Changelog' },
  language: 'Language',
  rights: (year: number, owner: string) => `© ${year} ${owner}. Ploidkit and ploid are trademarks of their owner.`,
  legal: { label: 'Legal', license: 'License', terms: 'Terms of use', contact: 'Contact' },
  install: {
    system: 'System',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Select and copy',
    copyLabel: 'Copy the command',
  },
  landing: {
    eyebrow: 'A development methodology for Claude Code',
    h1: 'From an idea to working software, with agents doing the heavy lifting.',
    lead: 'Ploidkit takes a product from research to release with one person in control. Agents research, define, design, build, test and document; you review small pieces and validate what runs.',
    needs: 'Needs Docker and Claude Code. Then run <code>ploid init</code> in a project and open Claude Code.',
    start: 'Get started',
    read: 'Read the guide',
    flowTitle: 'The whole path, one command at a time',
    flowIntro:
      'Each stage is a skill you run in Claude Code. Skip the ones a project does not need; <code>/ploid:project-compass</code> tells you where you are and what comes next.',
    flow: [
      { stage: 'Explore', skills: skills.explore, text: 'Research the field and the products that already solve a similar problem. A technical doubt gets a time-boxed proof of concept that is thrown away.' },
      { stage: 'Define', skills: skills.define, text: 'The problem, the users, the scope, the requirements and the constraints, written once and kept current.' },
      { stage: 'Design', skills: skills.design, text: 'Identity, design system, screens and a clickable prototype: real design resources, not a document about them.' },
      { stage: 'Architect', skills: skills.architect, text: 'The base architecture, with every technical decision recorded so it never silently constrains the future.' },
      { stage: 'Plan', skills: skills.plan, text: 'A few milestone features in build order; each feature split into flows, contracts, integration scenarios and small tasks.' },
      { stage: 'Build', skills: skills.build, text: 'An unattended sweep develops the tasks, reviews them, runs the checks and fixes what they find, within a token budget.' },
      { stage: 'Verify', skills: skills.verify, text: 'The feature runs for real against its acceptance script, and you get a one-screen checklist: your review is the gate.' },
      { stage: 'Ship', skills: skills.ship, text: 'Push the work, read the CI in plain words, and publish a version with its changelog, tag and images when you say go.' },
    ] as Step[],
    traitsTitle: 'Built for a solo founder',
    traits: [
      { title: 'You stay in control', text: 'Work comes in small units you can review on their own. Nothing is published until you start it.' },
      { title: 'Agents with little context', text: 'Each agent gets only what its job needs, so runs stay focused, cheap and repeatable.' },
      { title: 'Decisions on record', text: 'Product and technical decisions are written down with their reasons, and later work reads them.' },
      { title: 'Proof, not promises', text: 'A task proves its acceptance criteria: its tests fail before the change and pass after it.' },
      { title: 'Docker only', text: 'Every install, build, test and run happens in containers. Your machine stays clean.' },
      { title: 'Cost you can see', text: 'Every run records its agents, tokens and outcome. <code>ploid report</code> shows where the effort went.' },
    ],
    binaryTitle: 'One binary',
    binary: [
      '<code>ploid</code> carries the Claude Code plugin: skills, agents, a development workflow and the hooks that keep agents in Docker. It installs Ploidkit into each project, keeps it up to date, runs and proves tests, and reads your CI.',
      'The plugin turns on only in the projects where you run <code>ploid init</code>.',
    ],
    newProject: 'Start a new project →',
    existingProject: 'Bring an existing one in →',
    session: 'Example session',
  },
  guide: {
    title: 'Guide',
    description: 'How to install and use Ploidkit, step by step.',
    lead: 'How to install Ploidkit and use it on a project, step by step.',
    onPage: 'On this page',
    pages: 'Pages',
    untranslated: '',
    blurbs: {
      install: 'The binary and the plugin, once per machine.',
      'new-project': 'From an empty repository to the first feature.',
      'existing-project': 'Bring a project that already has code into Ploidkit.',
      'feature-cycle': 'What you run, see and check while a feature is built.',
      'changes-and-hotfix': 'A bug or tweak outside a feature, and an urgent fix to what is published.',
      'integrate-and-publish': 'Push, follow the CI, and publish a version.',
      troubleshooting: 'A stopped sweep, a budget reached, a blocked task, a red CI.',
    } as Record<string, string>,
  },
  download: {
    title: 'Download',
    description: 'Download ploid for Linux, macOS and Windows.',
    lead: 'The install script picks the right file, checks it and sets up the plugin. It is the easy way:',
    byHand:
      'Prefer to do it by hand? Pick your file below, check it against <code>SHA256SUMS</code>, put <code>ploid</code> on your <code>PATH</code> and run <code>ploid setup</code>. The <a href="/guide/install/#by-hand">install guide</a> shows how.',
    empty: 'The first version is not published yet.',
    latest: 'latest',
    system: 'System',
    file: 'File',
    size: 'Size',
    changes: 'What changed',
    plugin: 'Plugin only (zip)',
    accept: 'By downloading or installing Ploidkit you accept its <a href="/license/">license</a>.',
  },
  changelog: {
    title: 'Changelog',
    description: 'What changed in each version of Ploidkit.',
    empty: 'The first version is not published yet.',
    inEnglish: '',
  },
  license: {
    title: 'License',
    description: 'The license under which Ploidkit is offered.',
    intro: [] as string[],
    summary: [] as string[],
    after: '',
    ships: 'This text ships as <code>LICENSE</code> in every download. Questions: see the <a href="/terms/#contact">contact</a> in the terms of use.',
  },
  terms: { title: 'Terms of use', description: 'The terms of use of ploidkit.com.', updated: 'Last updated' },
  notFound: { title: 'Not found', text: 'There is nothing at this address.', home: 'Home' },
};

type Strings = typeof en;

const es: Strings = {
  title: 'Ploidkit: una metodología de desarrollo para Claude Code',
  description:
    'Ploidkit es una metodología de desarrollo asistida por IA para Claude Code: una persona al mando, y agentes que investigan, diseñan, programan, prueban y documentan.',
  skip: 'Ir al contenido',
  home: 'Ploidkit, inicio',
  nav: { label: 'Principal', guide: 'Guía', download: 'Descargar', changelog: 'Cambios' },
  language: 'Idioma',
  rights: (year: number, owner: string) => `© ${year} ${owner}. Ploidkit y ploid son marcas de su titular.`,
  legal: { label: 'Legal', license: 'Licencia', terms: 'Términos de uso', contact: 'Contacto' },
  install: {
    system: 'Sistema',
    copy: 'Copiar',
    copied: 'Copiado',
    copyFailed: 'Selecciónalo y cópialo',
    copyLabel: 'Copiar el comando',
  },
  landing: {
    eyebrow: 'Una metodología de desarrollo para Claude Code',
    h1: 'De una idea a software que funciona, con agentes que hacen el trabajo pesado.',
    lead: 'Ploidkit lleva un producto de la investigación a la publicación con una sola persona al mando. Los agentes investigan, definen, diseñan, construyen, prueban y documentan; tú revisas piezas pequeñas y validas lo que funciona.',
    needs: 'Necesita Docker y Claude Code. Después ejecuta <code>ploid init</code> en un proyecto y abre Claude Code.',
    start: 'Empezar',
    read: 'Leer la guía',
    flowTitle: 'Todo el camino, un comando a la vez',
    flowIntro:
      'Cada etapa es una skill que ejecutas en Claude Code. Sáltate las que un proyecto no necesita; <code>/ploid:project-compass</code> te dice dónde estás y qué sigue.',
    flow: [
      { stage: 'Explorar', skills: skills.explore, text: 'Investiga el campo y los productos que ya resuelven un problema parecido. Una duda técnica se resuelve con una prueba de concepto acotada, que después se descarta.' },
      { stage: 'Definir', skills: skills.define, text: 'El problema, los usuarios, el alcance, los requisitos y las restricciones, escritos una vez y mantenidos al día.' },
      { stage: 'Diseñar', skills: skills.design, text: 'Identidad, sistema de diseño, pantallas y un prototipo navegable: recursos de diseño reales, no un documento sobre ellos.' },
      { stage: 'Arquitectura', skills: skills.architect, text: 'La arquitectura base, con cada decisión técnica registrada para que nunca limite el futuro sin que se note.' },
      { stage: 'Planificar', skills: skills.plan, text: 'Unas pocas features hito, en orden de construcción; cada una dividida en flujos, contratos, escenarios de integración y tareas pequeñas.' },
      { stage: 'Construir', skills: skills.build, text: 'Un barrido desatendido desarrolla las tareas, las revisa, corre los controles y corrige lo que encuentran, dentro de un presupuesto de tokens.' },
      { stage: 'Verificar', skills: skills.verify, text: 'La feature corre de verdad contra su script de aceptación, y recibes una lista de control de una pantalla: tu revisión es la que decide.' },
      { stage: 'Publicar', skills: skills.ship, text: 'Sube el trabajo, lee la CI en palabras simples y publica una versión con su changelog, su tag y sus imágenes cuando tú lo digas.' },
    ],
    traitsTitle: 'Pensado para quien emprende solo',
    traits: [
      { title: 'Tú tienes el control', text: 'El trabajo llega en unidades pequeñas que puedes revisar por separado. Nada se publica hasta que tú lo inicias.' },
      { title: 'Agentes con poco contexto', text: 'Cada agente recibe solo lo que su trabajo necesita, así cada ejecución es enfocada, barata y repetible.' },
      { title: 'Decisiones registradas', text: 'Las decisiones de producto y técnicas se escriben con sus razones, y el trabajo posterior las lee.' },
      { title: 'Pruebas, no promesas', text: 'Una tarea demuestra sus criterios de aceptación: sus tests fallan antes del cambio y pasan después.' },
      { title: 'Solo Docker', text: 'Cada instalación, compilación, prueba y ejecución ocurre en contenedores. Tu máquina queda limpia.' },
      { title: 'Un costo que se ve', text: 'Cada ejecución registra sus agentes, sus tokens y su resultado. <code>ploid report</code> muestra adónde fue el esfuerzo.' },
    ],
    binaryTitle: 'Un solo binario',
    binary: [
      '<code>ploid</code> trae el plugin de Claude Code: skills, agentes, un flujo de desarrollo y los hooks que mantienen a los agentes dentro de Docker. Instala Ploidkit en cada proyecto, lo mantiene al día, corre y demuestra los tests, y lee tu CI.',
      'El plugin se activa solo en los proyectos donde ejecutas <code>ploid init</code>.',
    ],
    newProject: 'Empezar un proyecto nuevo →',
    existingProject: 'Sumar uno existente →',
    session: 'Sesión de ejemplo',
  },
  guide: {
    title: 'Guía',
    description: 'Cómo instalar y usar Ploidkit, paso a paso.',
    lead: 'Cómo instalar Ploidkit y usarlo en un proyecto, paso a paso.',
    onPage: 'En esta página',
    pages: 'Páginas',
    untranslated: 'Esta página todavía no está traducida: la ves en inglés.',
    blurbs: {
      install: 'El binario y el plugin, una vez por máquina.',
      'new-project': 'De un repositorio vacío a la primera feature.',
      'existing-project': 'Sumar a Ploidkit un proyecto que ya tiene código.',
      'feature-cycle': 'Qué ejecutas, ves y compruebas mientras se construye una feature.',
      'changes-and-hotfix': 'Un bug o un ajuste fuera de una feature, y un arreglo urgente a lo publicado.',
      'integrate-and-publish': 'Subir el trabajo, seguir la CI y publicar una versión.',
      troubleshooting: 'Un barrido detenido, un presupuesto alcanzado, una tarea bloqueada, una CI en rojo.',
    },
  },
  download: {
    title: 'Descargar',
    description: 'Descarga ploid para Linux, macOS y Windows.',
    lead: 'El script de instalación elige el archivo correcto, lo verifica y configura el plugin. Es la forma fácil:',
    byHand:
      '¿Prefieres hacerlo a mano? Elige tu archivo abajo, verifícalo contra <code>SHA256SUMS</code>, pon <code>ploid</code> en tu <code>PATH</code> y ejecuta <code>ploid setup</code>. La <a href="/es/guide/install/#a-mano">guía de instalación</a> muestra cómo.',
    empty: 'La primera versión todavía no está publicada.',
    latest: 'última',
    system: 'Sistema',
    file: 'Archivo',
    size: 'Tamaño',
    changes: 'Qué cambió',
    plugin: 'Solo el plugin (zip)',
    accept: 'Al descargar o instalar Ploidkit aceptas su <a href="/es/license/">licencia</a>.',
  },
  changelog: {
    title: 'Cambios',
    description: 'Qué cambió en cada versión de Ploidkit.',
    empty: 'La primera versión todavía no está publicada.',
    inEnglish: 'El registro de cambios se publica en inglés.',
  },
  license: {
    title: 'Licencia',
    description: 'La licencia con la que se ofrece Ploidkit.',
    intro: [
      'La licencia de Ploidkit está en inglés, y es ese texto el que vale: el mismo archivo <code>LICENSE</code> que viene en cada descarga. En resumen:',
    ],
    summary: [
      'Puedes usar Ploidkit gratis, para uso personal y comercial.',
      'No puedes copiar, redistribuir ni modificar Ploidkit en sí.',
      'Lo que construyes con Ploidkit es tuyo; los archivos que instala en tu proyecto puedes conservarlos, cambiarlos y distribuirlos con él.',
    ],
    after: 'Este resumen no reemplaza la licencia. El texto completo:',
    ships: '¿Preguntas? Escribe al <a href="/es/terms/#contact">contacto</a> de los términos de uso.',
  },
  terms: { title: 'Términos de uso', description: 'Los términos de uso de ploidkit.com.', updated: 'Última actualización' },
  notFound: { title: 'No encontrada', text: 'No hay nada en esta dirección.', home: 'Inicio' },
};

export const ui: Record<Lang, Strings> = { en, es };
