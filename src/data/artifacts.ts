import contextMd from '../../artifacts_package/01_context/context_v1.md?raw';
import inversionMd from '../../artifacts_package/01_context/inversion_v1.md?raw';
import glossaryMd from '../../artifacts_package/02_texts/glossary_v2.md?raw';
import promptLibraryMd from '../../artifacts_package/02_texts/prompt_library_v1.md?raw';
import artPromptsMd from '../../artifacts_package/03_art/art_prompts_v1.md?raw';
import questsDialogsMd from '../../artifacts_package/04_quests_dialogs/quests_and_dialogs_v1.md?raw';
import questsJsonRaw from '../../artifacts_package/04_quests_dialogs/quests_v1.json?raw';
import dialogsJsonRaw from '../../artifacts_package/04_quests_dialogs/dialogs_v1.json?raw';
import teaserVoiceMd from '../../artifacts_package/05_multimedia/teaser_and_voice_v1.md?raw';
import validatorPy from '../../artifacts_package/06_journal_and_validator/validator.py?raw';
import brokenQuestsJsonRaw from '../../artifacts_package/06_journal_and_validator/test_broken_quests_v1.json?raw';
import journalMd from '../../artifacts_package/06_journal_and_validator/journal_v1.md?raw';
import slidesMd from '../../artifacts_package/presentation_slides.md?raw';

export type ArtifactFormat = 'markdown' | 'json' | 'python';

export interface ArtifactFile {
  id: string;
  folder: string;
  folderLabel: string;
  filename: string;
  path: string;
  version: string;
  format: ArtifactFormat;
  summary: string;
  content: string;
}

export interface ConceptArtAsset {
  id: string;
  index: string;
  title: string;
  role: string;
  imageSrc: string;
  alt: string;
  terms: string[];
  prompt: string;
}

export interface QuestItem {
  id: string;
  title: string;
  is_start: boolean;
  is_end: boolean;
  required_item: string | null;
  reward_item: { id: string; name: string };
  next_id: string | null;
  goal: string;
  steps?: string[];
  success_condition?: string;
  fail_condition?: string;
  terms_used: string[];
}

export interface DialogOption {
  label: string;
  next_id: string;
}

export interface DialogNode {
  id: string;
  speaker: string;
  is_start: boolean;
  is_end: boolean;
  text: string;
  options: DialogOption[];
  next_id: string | null;
  terms_used: string[];
}

export interface DialogGroup {
  dialog_id: string;
  title: string;
  linked_quest_id: string;
  nodes: DialogNode[];
}

export interface TeaserFrame {
  id: string;
  startSec: number;
  endSec: number;
  timecode: string;
  artIndex: number;
  title: string;
  subtitleTitle: string;
  subtitleBody: string;
  voiceFile: string | null;
  voiceText: string | null;
  sfxNote: string;
  musicDb: string;
  isPackshot?: boolean;
}

export const TEAM_MEMBERS = [
  'Дронов Максим Олегович',
  'Исаков Артур',
  'Мурзин Дмитрий',
  'Федюшин Матвей',
];

export const ARTIFACT_FILES: ArtifactFile[] = [
  {
    id: 'context_v1',
    folder: '01_context',
    folderLabel: '01. Контекст',
    filename: 'context_v1.md',
    path: '01_context/context_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Концепт игры, обоснование LLM под РФ, рефлексия по цепочкам промптов и следующие этапы.',
    content: contextMd,
  },
  {
    id: 'inversion_v1',
    folder: '01_context',
    folderLabel: '01. Контекст',
    filename: 'inversion_v1.md',
    path: '01_context/inversion_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Пример техники «Инверсия вопроса» (DeepSeek-V3): план тренировок для IT-специалиста.',
    content: inversionMd,
  },
  {
    id: 'glossary_v2',
    folder: '02_texts',
    folderLabel: '02. Тексты',
    filename: 'glossary_v2.md',
    path: '02_texts/glossary_v2.md',
    version: 'v2',
    format: 'markdown',
    summary: '15 каноничных терминов в 4 категориях + лог ручных правок после v1.',
    content: glossaryMd,
  },
  {
    id: 'prompt_library_v1',
    folder: '02_texts',
    folderLabel: '02. Тексты',
    filename: 'prompt_library_v1.md',
    path: '02_texts/prompt_library_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Переиспользуемый шаблон цепочки: Черновик -> Жёсткий редактор (5 проблем) -> Точечный финал.',
    content: promptLibraryMd,
  },
  {
    id: 'art_prompts_v1',
    folder: '03_art',
    folderLabel: '03. Арт',
    filename: 'art_prompts_v1.md',
    path: '03_art/art_prompts_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Базовый стилевой референс-промпт (EN) и 4 промпта концепт-артов 16:9.',
    content: artPromptsMd,
  },
  {
    id: 'quests_and_dialogs_v1',
    folder: '04_quests_dialogs',
    folderLabel: '04. Квесты и диалоги',
    filename: 'quests_and_dialogs_v1.md',
    path: '04_quests_dialogs/quests_and_dialogs_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Цепочка из 3 квестов, NPC Инженер Корсаков, 2 ветвящихся диалога и рецепты промптов.',
    content: questsDialogsMd,
  },
  {
    id: 'quests_v1',
    folder: '04_quests_dialogs',
    folderLabel: '04. Квесты и диалоги',
    filename: 'quests_v1.json',
    path: '04_quests_dialogs/quests_v1.json',
    version: 'v1',
    format: 'json',
    summary: 'Валидный JSON-граф 3 связанных квестов с проверкой наград и терминов.',
    content: questsJsonRaw,
  },
  {
    id: 'dialogs_v1',
    folder: '04_quests_dialogs',
    folderLabel: '04. Квесты и диалоги',
    filename: 'dialogs_v1.json',
    path: '04_quests_dialogs/dialogs_v1.json',
    version: 'v1',
    format: 'json',
    summary: 'Валидный JSON-граф 2 диалогов (8 узлов) с ветками ответов игрока.',
    content: dialogsJsonRaw,
  },
  {
    id: 'teaser_and_voice_v1',
    folder: '05_multimedia',
    folderLabel: '05. Мультимедиа',
    filename: 'teaser_and_voice_v1.md',
    path: '05_multimedia/teaser_and_voice_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Рецепт озвучки Yandex SpeechKit, 4 реплики NPC и раскадровка тизера на 22 секунды.',
    content: teaserVoiceMd,
  },
  {
    id: 'validator_py',
    folder: '06_journal_and_validator',
    folderLabel: '06. Журнал и валидатор',
    filename: 'validator.py',
    path: '06_journal_and_validator/validator.py',
    version: 'v1',
    format: 'python',
    summary: 'Скрипт проверки проекта на стандартной библиотеке Python (8 правил, без pip install).',
    content: validatorPy,
  },
  {
    id: 'test_broken_quests_v1',
    folder: '06_journal_and_validator',
    folderLabel: '06. Журнал и валидатор',
    filename: 'test_broken_quests_v1.json',
    path: '06_journal_and_validator/test_broken_quests_v1.json',
    version: 'v1',
    format: 'json',
    summary: 'Намеренно битый JSON с дубликатом id, битым next_id и чужим термином для демо на защите.',
    content: brokenQuestsJsonRaw,
  },
  {
    id: 'journal_v1',
    folder: '06_journal_and_validator',
    folderLabel: '06. Журнал и валидатор',
    filename: 'journal_v1.md',
    path: '06_journal_and_validator/journal_v1.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Реестр версий, журнал мультимедиа, правовой блок (CC0, маркировка ИИ, нет ПДн) и shadow-прогон.',
    content: journalMd,
  },
  {
    id: 'presentation_slides',
    folder: 'root',
    folderLabel: 'Презентация',
    filename: 'presentation_slides.md',
    path: 'presentation_slides.md',
    version: 'v1',
    format: 'markdown',
    summary: 'Дека защиты из 11 слайдов по принципу «один слайд — один тезис».',
    content: slidesMd,
  },
];

export const STYLE_ANCHOR_PROMPT =
  'Industrial tactical sci-fi concept art, gritty near-future corporate megastructure aesthetic, muted slate-graphite and weathered gunmetal palette with sharp amber and ice-cyan holographic accents, crisp hard-surface mechanical design, volumetric warehouse haze, soft overhead directional lighting, high-detail matte painting, clean silhouettes, cinematic composition, no text, no watermarks.';

export const CONCEPT_ARTS: ConceptArtAsset[] = [
  {
    id: 'art_01_arena',
    index: '01',
    title: 'Арена и Тактическая сетка (Сектор-9)',
    role: 'Окружение · Кадр 1 тизера (00:00–00:05)',
    imageSrc: '/src/assets/images/arena_tactical_grid_1796562324062.jpg',
    alt: 'Изометрический вид подземной арены Сектора-9 с тактической сеткой и янтарными энергопилонами',
    terms: ['Сектор-9', 'Тактическая сетка', 'Энергопилон', 'Сдвиг сетки'],
    prompt: `${STYLE_ANCHOR_PROMPT} Elevated isometric wide shot of an automated underground server depot combat arena, modular dark steel floor tiles etched with a crisp glowing tactical square grid, amber energy relay pylons and low armored cover barricades, overhead industrial gantry rails, subtle atmospheric dust beams.`,
  },
  {
    id: 'art_02_drone',
    index: '02',
    title: 'Боевой Дрон «Авангард-04»',
    role: 'Юнит игрока · Кадр 3 тизера (00:11–00:16)',
    imageSrc: '/src/assets/images/combat_drone_vanguard_1796562324806.jpg',
    alt: 'Концепт-арт бронированного ховер-дрона Авангард-04 в ремонтном ангаре с янтарным слотом логического ядра',
    terms: ['Дрон «Авангард-04»', 'Логический картридж', 'Нодовая логика'],
    prompt: `${STYLE_ANCHOR_PROMPT} Three-quarter studio concept view of a compact armored autonomous combat drone hovering slightly above a steel hangar deck, matte dark titanium hull plates with realistic edge wear, exposed modular logic-core socket glowing with crisp amber optical fibers, articulated kinetic turret and sensor optics array.`,
  },
  {
    id: 'art_03_engineer',
    index: '03',
    title: 'NPC — Инженер Корсаков',
    role: 'Квестодатель · Кадр 2 тизера (00:05–00:11)',
    imageSrc: '/src/assets/images/npc_engineer_korsakov_1796562326861.jpg',
    alt: 'Портрет Инженера Корсакова в ремонтном бункере с логическим картриджем в руках',
    terms: ['Инженер Корсаков', 'Логический картридж', 'Оператор'],
    prompt: `${STYLE_ANCHOR_PROMPT} Medium portrait of a pragmatic veteran field robotics engineer in his mid-40s standing inside a cramped bunker workshop, short grey-streaked beard, weathered dark utility jacket with tool straps, optical diagnostic visor pushed up on his forehead, holding a brushed-aluminum logic cartridge emitting a faint amber edge light, warm workbench key light against cool slate shadows.`,
  },
  {
    id: 'art_04_terminal',
    index: '04',
    title: 'Тактический Терминал «Такт-7»',
    role: 'Интерфейс редактора · Кадр 4 тизера (00:16–00:22)',
    imageSrc: '/src/assets/images/tactical_terminal_console_1796562328634.jpg',
    alt: 'Полевая бронированная консоль Терминал Такт-7 со схемой нодовой логики IF/THEN на экране',
    terms: ['Терминал «Такт-7»', 'Нодовая логика', 'Приоритет ветки', 'Логический картридж'],
    prompt: `${STYLE_ANCHOR_PROMPT} Dramatic angled close-up of a ruggedized field tactical programming console on a scarred metal workbench, dark anti-glare monitor displaying a clean geometric node-graph flowchart of glowing amber and ice-cyan rectangular blocks connected by crisp vector lines, tactile mechanical switches, braided fiber diagnostic cables linked to an open drone core module.`,
  },
];

export const TEASER_FRAMES: TeaserFrame[] = [
  {
    id: 'frame_1',
    startSec: 0,
    endSec: 5,
    timecode: '00:00 – 00:05',
    artIndex: 0,
    title: 'Арена Сектор-9',
    subtitleTitle: 'Сектор-9 на карантине',
    subtitleBody: 'Контур «Вектор» перекрыл все шлюзы.',
    voiceFile: 'voice_01_sector.wav',
    voiceText: 'Сектор-9 закрыт на карантин. Контур «Вектор» сжёг здесь всех, кто лез напролом.',
    sfxNote: 'Медленный наезд на Энергопилон · гул вентиляции + басовый пульс CC0',
    musicDb: '-14 dB под речью',
  },
  {
    id: 'frame_2',
    startSec: 5,
    endSec: 11,
    timecode: '00:05 – 00:11',
    artIndex: 2,
    title: 'Инженер Корсаков',
    subtitleTitle: 'Инженер Корсаков',
    subtitleBody: 'В Мёртвой зоне ручной пульт бесполезен — железо должно думать само.',
    voiceFile: 'voice_02_korsakov.wav',
    voiceText: 'Я — Инженер Корсаков. В Мёртвой зоне ручной пульт бесполезен — железо должно думать само.',
    sfxNote: 'Смещение кадра к картриджу · щелчок разъёма (CC0)',
    musicDb: '-14 dB под речью',
  },
  {
    id: 'frame_3',
    startSec: 11,
    endSec: 16,
    timecode: '00:11 – 00:16',
    artIndex: 1,
    title: 'Дрон «Авангард-04»',
    subtitleTitle: 'Дрон «Авангард-04»',
    subtitleBody: 'Один Логический тик = 0,5 секунды.',
    voiceFile: 'voice_03_drone.wav',
    voiceText: 'Загружай Логический картридж в Дрон «Авангард-04». Каждые полсекунды — один Логический тик.',
    sfxNote: 'Диагональный пролёт к ядру · запуск турбин и сервоприводов',
    musicDb: '-14 dB под речью',
  },
  {
    id: 'frame_4',
    startSec: 16,
    endSec: 20.5,
    timecode: '00:16 – 00:20.5',
    artIndex: 3,
    title: 'Терминал «Такт-7»',
    subtitleTitle: 'Нодовая логика IF / THEN',
    subtitleBody: 'Программируй тактику. Переживи Сдвиг сетки.',
    voiceFile: 'voice_04_terminal.wav',
    voiceText: 'Собери нодовую логику на Терминале «Такт-7», переживи Сдвиг сетки — и забери сектор обратно.',
    sfxNote: 'Наезд на граф IF/THEN · серия тактовых кликов реле',
    musicDb: '-14 dB под речью',
  },
  {
    id: 'frame_5',
    startSec: 20.5,
    endSec: 22,
    timecode: '00:20.5 – 00:22',
    artIndex: 3,
    title: 'Пэкшот',
    subtitleTitle: 'GridShift: AI Tactics',
    subtitleBody: 'Группа 1227 · Вертикальный срез проекта',
    voiceFile: null,
    voiceText: null,
    sfxNote: 'Удар саб-баса + затухание реле',
    musicDb: '-6 dB финал',
    isPackshot: true,
  },
];

export const PARSED_QUESTS: { quests: QuestItem[] } = JSON.parse(questsJsonRaw);
export const PARSED_BROKEN_QUESTS: { quests: QuestItem[] } = JSON.parse(brokenQuestsJsonRaw);
export const PARSED_DIALOGS: { npc: { name: string; traits: string[] }; dialogs: DialogGroup[] } =
  JSON.parse(dialogsJsonRaw);

export interface GlossaryEntry {
  term: string;
  category: string;
  definition: string;
}

export function extractGlossaryEntries(): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  let currentCategory = 'Общее';
  for (const line of glossaryMd.split('\n')) {
    const catMatch = line.match(/^##\s+Категория\s+\d+\.\s+(.+)$/);
    if (catMatch) {
      currentCategory = catMatch[1].trim();
      continue;
    }
    const termMatch = line.match(/^\s*-\s+\*\*([^*]+?)\*\*\s+[—-]\s+(.+)$/);
    if (termMatch) {
      entries.push({
        term: termMatch[1].trim(),
        category: currentCategory,
        definition: termMatch[2].trim(),
      });
    }
  }
  return entries;
}
