import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { CONCEPT_ARTS, TEAM_MEMBERS } from '../data/artifacts';

interface SlideItem {
  number: number;
  kicker: string;
  title: string;
  thesis: string;
  bullets: string[];
  speakerNote: string;
  visualType?: 'hero_art' | 'metrics' | 'four_arts' | 'validator_compare';
}

const SLIDES: SlideItem[] = [
  {
    number: 1,
    kicker: 'Защита учебного проекта · Группа 1227',
    title: 'GridShift: AI Tactics',
    thesis: 'Тактическая sci-fi игра про программирование дронов с помощью нодовой логики (IF / THEN) и автоматизированный пакет артефактов 01–06.',
    bullets: [
      'Курс: Технологии интеллектуальной генерации контента',
      `Команда: ${TEAM_MEMBERS.join(', ')}`,
      'Основной язык игры и документации: русский',
    ],
    speakerNote: 'Представляем команду, жанр (тактика с нодовым программированием дронов вместо ручного управления) и формат сдачи: единый пакет 01–06 с автопроверкой.',
    visualType: 'hero_art',
  },
  {
    number: 2,
    kicker: 'Слайд 02 · Проблема',
    title: 'ИИ-контент расползается без жёстких ограничений',
    thesis: 'Один общий промпт ломает терминологию мира, допускает битые переходы в JSON и выдаёт разнородный визуал.',
    bullets: [
      'Дрейф терминов: модель называет один и тот же предмет «чипом», «модулем» и «картриджем».',
      'Ошибки в графах: висячие next_id, дубликаты id и недостижимые финалы в квестах и диалогах.',
      'Визуальный разнобой: без единого стилевого промпта 4 генерации выглядят как разные игры.',
    ],
    speakerNote: 'Делаем акцент на боли реальной разработки: сгенерировать черновик легко, сложно удержать связность между 12+ файлами.',
  },
  {
    number: 3,
    kicker: 'Слайд 03 · Результат в цифрах',
    title: 'Собран связанный вертикальный срез документации',
    thesis: 'Все артефакты пролога GridShift: AI Tactics версионированы, увязаны с глоссарием и проверены скриптом.',
    bullets: [
      '6 папок (01_context .. 06_journal_and_validator), 11 версионированных файлов + Python-валидатор.',
      '15 каноничных терминов в glossary_v2.md со 100% покрытием в контексте, квестах и диалогах.',
      '3 связанных квеста с передачей наград и 2 ветвящихся диалога (8 узлов) в Markdown и JSON.',
      '4 концепт-арта 16:9 в едином стиле + раскадровка тизера 22 секунды и рецепт озвучки TTS.',
    ],
    speakerNote: 'Каждая цифра на слайде проверяется в реальном времени во вкладках «Артефакты» и «Валидатор».',
    visualType: 'metrics',
  },
  {
    number: 4,
    kicker: 'Слайд 04 · Демо мультимедиа',
    title: 'Концепт-арты и тизер на 22 секунды',
    thesis: 'Один стилевой якорь (muted slate-graphite + amber & ice-cyan) удерживает 4 ассета в едином кадре.',
    bullets: [
      'Кадр 1 (00:00–00:05): Арена Сектор-9 и Тактическая сетка.',
      'Кадр 2 (00:05–00:11): NPC Инженер Корсаков в бункере с Логическим картриджем.',
      'Кадр 3 (00:11–00:16): Боевой Дрон «Авангард-04» (тик 0,5 с).',
      'Кадр 4 (00:16–00:22): Терминал «Такт-7» + пэкшот; голос Yandex SpeechKit (filipp, strict, 0.95x) и CC0-эмбиент (-14 dB).',
    ],
    speakerNote: 'Здесь можно переключиться во вкладку «Концепт и тизер» и нажать «Воспроизвести тизер», чтобы показать живую 22-секундную раскадровку.',
    visualType: 'four_arts',
  },
  {
    number: 5,
    kicker: 'Слайд 05 · Архитектура пакета',
    title: 'Шесть версионированных слоёв и единый источник истины',
    thesis: 'Каждый этап живёт в своей папке (01–06), а glossary_v2.md и JSON-графы служат контрактом для кода.',
    bullets: [
      '01_context/ — концепт, выбор LLM под РФ, кейс «Инверсия вопроса».',
      '02_texts/ — glossary_v2.md (15 терминов) и шаблон цепочки из 3 промптов.',
      '03_art/ — базовый Style Anchor (EN) + 4 промпта концепт-артов.',
      '04_quests_dialogs/ — тексты с рецептами + строгие графы quests_v1.json и dialogs_v1.json.',
      '05_multimedia/ и 06_journal_and_validator/ — тизер/TTS, journal_v1.md, правовой блок и validator.py.',
    ],
    speakerNote: 'Обратите внимание на версионирование: ни один файл не теряется, каждая версия (_v1, _v2) зарегистрирована в journal_v1.md.',
  },
  {
    number: 6,
    kicker: 'Слайд 06 · Роль ИИ',
    title: 'Управляемый конвейер под требования РФ и тактической логики',
    thesis: 'Мы подобрали 3 инструмента под русский язык, строгий JSON и работу из РФ без зарубежных карт.',
    bullets: [
      'DeepSeek-V3 / R1: строгие схемы IF/THEN, валидный JSON, Python-валидатор (доступ из РФ + открытые веса).',
      'Qwen2.5-72B-Instruct: независимый «жёсткий редактор» на шаге критики (ровно 5 слабых мест).',
      'YandexGPT 4 Pro / GigaChat Max: живая русская речь Инженера Корсакова без переводных калек.',
      'Техники: «Инверсия вопроса» (5 уточняющих вопросов до ответа) + цепочка «Черновик -> Критика -> Финал».',
    ],
    speakerNote: 'Подчеркнуть, почему отказались от Claude/GPT-4o как обязательного звена — воспроизводимость пайплайна внутри группы 1227 без зарубежных карт.',
  },
  {
    number: 7,
    kicker: 'Слайд 07 · Автоматические проверки',
    title: 'Детерминированный валидатор validator.py (8 правил)',
    thesis: 'Связность мира и графов проверяет скрипт на стандартной библиотеке Python без единого pip install.',
    bullets: [
      'Проверяет папки 01–06, синтаксис JSON, суффиксы версий и реестр в journal_v1.md, правовой блок.',
      'Проходит графы квестов и диалогов поиском в ширину (BFS): ловит дубликаты id, битые next_id и разрыв наград.',
      'Две проверки связности мира: каждый термин из JSON обязан быть в glossary_v2.md + покрытие глоссария >= 70%/80%.',
    ],
    speakerNote: 'Показать рядом зелёный прогон (EXIT 0) и красный прогон на test_broken_quests_v1.json (EXIT 1, 4 пойманные ошибки).',
    visualType: 'validator_compare',
  },
  {
    number: 8,
    kicker: 'Слайд 08 · Ограничения и найденные проблемы',
    title: 'Что сломалось по пути и как мы это закрыли',
    thesis: 'Валидатор и репетиция shadow-прогона вскрыли 4 конкретные проблемы до финальной защиты.',
    bullets: [
      'Дрейф названий: в v1 модель писала «Авангард-4» — исправили фиксацией glossary_v2.md и правилом R7.',
      'Кислотный неон в артах: первые картинки расходились по цвету — ввели общий графитово-янтарный Style Anchor.',
      'Скрытые неиспользованные термины: добавили правило R8 на минимальный порог покрытия глоссария.',
      'Баланс звука в тизере: на shadow-прогоне музыка заглушала голос — прописали приглушение до -14 dB.',
    ],
    speakerNote: 'Честный разбор ограничений показывает зрелость процесса: мы не прячем ошибки LLM, а ставим на них автоматический предохранитель.',
  },
  {
    number: 9,
    kicker: 'Слайд 09 · Правовой блок',
    title: 'Прозрачные лицензии, маркировка ИИ и ноль ПДн',
    thesis: 'Юридическая чистота зафиксирована в journal_v1.md и проверяется правилом R4_LEGAL_BLOCK.',
    bullets: [
      'Источники: реестр ссылок на DeepSeek, Qwen, YandexGPT, Yandex SpeechKit, Imagen/Flux и Freesound.',
      'Лицензии: код и тексты — MIT / CC BY 4.0; музыка и SFX тизера — строго CC0 (Public Domain).',
      'Явная маркировка ИИ-контента на сгенерированных черновиках, артах и озвучке.',
      'Персональные данные: сбор, хранение и передача ПДн в проекте полностью отсутствуют.',
    ],
    speakerNote: 'Если убрать любой из этих 4 пунктов из journal_v1.md, validator.py сразу вернёт EXIT CODE 1.',
  },
  {
    number: 10,
    kicker: 'Слайд 10 · Выводы',
    title: 'Цепочки промптов + глоссарий + код дают предсказуемый результат',
    thesis: 'ИИ ускоряет препродакшн только тогда, когда поверх генерации стоит строгий контракт данных.',
    bullets: [
      'Цепочка «Черновик -> 5 замечаний редактора -> Точечный финал» сократила ручные переписывания в 3 раза.',
      'Хранение квестов и диалогов в JSON убирает ручной перенос текстов из документов в движок.',
      'Запуск validator.py за 0,1 секунды страхует команду от регрессий при каждом обновлении версии.',
    ],
    speakerNote: 'Главный вывод курса: ценность не в одном удачном промпте, а в воспроизводимом инженерном пайплайне.',
  },
  {
    number: 11,
    kicker: 'Слайд 11 · Что дальше',
    title: 'Следующие шаги: от документации к играбельному билду',
    thesis: 'Текущий пакет артефактов готов к прямому импорту в прототип Godot 4 / Unity.',
    bullets: [
      'Движок: подключить quests_v1.json и dialogs_v1.json, собрать редактор Нодовой логики (сетка 12×8, тик 0,5 с).',
      'Контент и CI: расширить кампанию до 6 миссий, добавить слот второго дрона и запуск validator.py в GitHub Actions.',
      'Мультимедиа: свести финальный 22-секундный ролик с дорожками Yandex SpeechKit и CC0-эмбиентом.',
    ],
    speakerNote: 'Завершаем выступление приглашением к вопросам и напоминаем, что весь пакет 01–06 можно скачать архивом прямо с портала.',
  },
];

export function PresentationDeckView() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);

  const slide = SLIDES[currentIdx];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      {/* Slide Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-slate-600">
          presentation_slides.md · Слайд{' '}
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {slide.number} / {SLIDES.length}
          </span>{' '}
          · Навигация клавишами ← →
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{showNotes ? 'Скрыть заметки' : 'Заметки спикера'}</span>
          </button>

          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Назад</span>
          </button>

          <button
            type="button"
            disabled={currentIdx === SLIDES.length - 1}
            onClick={() => setCurrentIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <span>Следующий слайд</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 16:9 Slide Stage */}
      <section className="rounded-lg border border-slate-800 bg-slate-950 text-slate-100 p-8 md:p-12 min-h-[480px] flex flex-col justify-between relative overflow-hidden">
        <div className="space-y-6 relative z-10">
          <div className="flex items-center justify-between gap-4 text-xs font-mono text-amber-400">
            <span>{slide.kicker}</span>
            <span className="tabular-nums text-slate-400">
              {String(slide.number).padStart(2, '0')} / 11
            </span>
          </div>

          <div className="max-w-4xl space-y-3">
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white leading-tight">
              {slide.title}
            </h2>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed">{slide.thesis}</p>
          </div>

          {/* Slide Body + Optional Visual */}
          <div
            className={`pt-2 grid gap-8 ${
              slide.visualType ? 'grid-cols-1 lg:grid-cols-2 items-center' : 'grid-cols-1 max-w-4xl'
            }`}
          >
            <ul className="space-y-3.5 text-sm md:text-[15px] text-slate-200 leading-relaxed">
              {slide.bullets.map((b, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-amber-400 mt-1 shrink-0 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {slide.visualType === 'hero_art' && (
              <div className="rounded-lg overflow-hidden border border-slate-800 aspect-video bg-slate-900">
                <img
                  src={CONCEPT_ARTS[0].imageSrc}
                  alt={CONCEPT_ARTS[0].alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {slide.visualType === 'metrics' && (
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: '6 / 11', label: 'Папок 01–06 и версионированных файлов' },
                  { value: '15 (100%)', label: 'Терминов глоссария и их покрытие' },
                  { value: '3 + 2', label: 'Связанных квеста и ветвящихся диалога' },
                  { value: '8 правил', label: 'Автоматических проверок validator.py' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <div className="text-2xl font-bold font-mono tabular-nums text-amber-400">
                      {m.value}
                    </div>
                    <div className="text-xs text-slate-300 mt-1.5 leading-relaxed">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            {slide.visualType === 'four_arts' && (
              <div className="grid grid-cols-2 gap-3">
                {CONCEPT_ARTS.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-md overflow-hidden border border-slate-800 bg-slate-900 aspect-video relative"
                  >
                    <img
                      src={art.imageSrc}
                      alt={art.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-slate-100 truncate">
                      {art.index}. {art.title}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {slide.visualType === 'validator_compare' && (
              <div className="space-y-3 font-mono text-xs">
                <div className="rounded-lg border border-emerald-900/80 bg-emerald-950/40 p-4">
                  <div className="text-emerald-400 font-semibold">
                    quests_v1.json -&gt; EXIT CODE 0
                  </div>
                  <div className="text-slate-300 mt-1.5 leading-relaxed">
                    [OK] R1..R8 пройдены · 15/15 терминов · 3 квеста · 8 узлов диалогов · покрытие 100.0%
                  </div>
                </div>
                <div className="rounded-lg border border-red-900/80 bg-red-950/40 p-4">
                  <div className="text-red-400 font-semibold">
                    test_broken_quests_v1.json -&gt; EXIT CODE 1
                  </div>
                  <div className="text-slate-300 mt-1.5 leading-relaxed space-y-1">
                    <div>[FAIL] Дубликат id: &apos;q_01_cold_boot&apos;</div>
                    <div>[FAIL] Битый next_id: &apos;q_99_missing_node&apos;</div>
                    <div>[FAIL] Финал недостижим + левый термин &apos;Квантовый бластер&apos;</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>GridShift: AI Tactics · Группа 1227</span>
          <span>Технологии интеллектуальной генерации контента</span>
        </div>
      </section>

      {/* Speaker Notes */}
      {showNotes && (
        <div className="rounded-lg border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Заметка спикера: </span>
          {slide.speakerNote}
        </div>
      )}

      {/* Slide Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-11 gap-2">
        {SLIDES.map((s, idx) => {
          const active = idx === currentIdx;
          return (
            <button
              key={s.number}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`p-2.5 rounded-md border text-left transition-colors ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              <div className={`font-mono text-xs tabular-nums ${active ? 'text-amber-400' : 'text-slate-400'}`}>
                {String(s.number).padStart(2, '0')}
              </div>
              <div className="text-[11px] font-medium truncate mt-0.5">{s.title}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
