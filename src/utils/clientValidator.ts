import { ARTIFACT_FILES, extractGlossaryEntries, type DialogGroup, type QuestItem } from '../data/artifacts';

export interface RuleOutcome {
  ruleId: string;
  title: string;
  passed: boolean;
  details: string;
  errors: { file: string; reason: string }[];
}

export interface ClientValidationResult {
  exitCode: 0 | 1;
  mode: 'clean' | 'broken';
  questFileUsed: string;
  rules: RuleOutcome[];
  totalErrors: number;
  stats: {
    folders: number;
    versionedArtifacts: number;
    jsonFiles: number;
    glossaryTerms: number;
    questsCount: number;
    dialogNodes: number;
    contextCoveragePct: number;
    qdCoveragePct: number;
  };
  terminalOutput: string;
}

const REQUIRED_DIRS = [
  '01_context',
  '02_texts',
  '03_art',
  '04_quests_dialogs',
  '05_multimedia',
  '06_journal_and_validator',
];

export function runClientValidator(mode: 'clean' | 'broken'): ClientValidationResult {
  const rules: RuleOutcome[] = [];
  const fileMap = new Map(ARTIFACT_FILES.map((f) => [f.path, f]));

  // R1_STRUCTURE
  const r1Errors: { file: string; reason: string }[] = [];
  for (const dir of REQUIRED_DIRS) {
    const count = ARTIFACT_FILES.filter((f) => f.folder === dir).length;
    if (count === 0) {
      r1Errors.push({ file: dir, reason: 'Обязательная папка отсутствует или пуста.' });
    }
  }
  rules.push({
    ruleId: 'R1_STRUCTURE',
    title: 'Структура папок 01–06',
    passed: r1Errors.length === 0,
    details: `Все ${REQUIRED_DIRS.length} папок (01–06) на месте и не пустые.`,
    errors: r1Errors,
  });

  // R2_JSON_SYNTAX
  const jsonFiles = ARTIFACT_FILES.filter((f) => f.format === 'json');
  const r2Errors: { file: string; reason: string }[] = [];
  const parsedJsons = new Map<string, unknown>();
  for (const jf of jsonFiles) {
    try {
      parsedJsons.set(jf.path, JSON.parse(jf.content));
    } catch (err) {
      r2Errors.push({
        file: jf.path,
        reason: `Ошибка синтаксиса JSON: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }
  rules.push({
    ruleId: 'R2_JSON_SYNTAX',
    title: 'Валидность JSON-файлов',
    passed: r2Errors.length === 0,
    details: `Все ${jsonFiles.length} JSON-файлов валидно распарсены.`,
    errors: r2Errors,
  });

  // R3_VERSIONING
  const journalText = fileMap.get('06_journal_and_validator/journal_v1.md')?.content ?? '';
  const versionedCandidates = ARTIFACT_FILES.filter(
    (f) => REQUIRED_DIRS.includes(f.folder) && (f.format === 'markdown' || f.format === 'json')
  );
  const r3Errors: { file: string; reason: string }[] = [];
  const versionRegex = /_v[1-9]\d*\.(md|json)$/i;
  for (const item of versionedCandidates) {
    if (!versionRegex.test(item.filename)) {
      r3Errors.push({
        file: item.path,
        reason: 'Имя артефакта должно содержать суффикс версии (_v1, _v2, _v3).',
      });
    } else if (!journalText.includes(item.filename)) {
      r3Errors.push({
        file: item.path,
        reason: `Версия файла '${item.filename}' не упомянута в 06_journal_and_validator/journal_v1.md.`,
      });
    }
  }
  rules.push({
    ruleId: 'R3_VERSIONING',
    title: 'Версионирование и реестр в журнале',
    passed: r3Errors.length === 0,
    details: `Все ${versionedCandidates.length} артефактов (.md/.json) версионированы и учтены в journal_v1.md.`,
    errors: r3Errors,
  });

  // R4_LEGAL_BLOCK
  const loweredJournal = journalText.toLowerCase();
  const r4Errors: { file: string; reason: string }[] = [];
  const legalChecks: [string, boolean][] = [
    ['Правовой блок', loweredJournal.includes('правовой блок')],
    [
      'Источники и ссылки на сервисы',
      loweredJournal.includes('источник') && (loweredJournal.includes('http://') || loweredJournal.includes('https://')),
    ],
    ['Лицензии и бесплатная музыка CC0', loweredJournal.includes('лицензи') && loweredJournal.includes('cc0')],
    [
      'Явная маркировка ИИ-контента',
      loweredJournal.includes('маркировк') &&
        (loweredJournal.includes('ии-контент') || loweredJournal.includes('сгенерирован')),
    ],
    ['Отметка об отсутствии персональных данных', loweredJournal.includes('персональных данных')],
  ];
  for (const [label, ok] of legalChecks) {
    if (!ok) {
      r4Errors.push({
        file: '06_journal_and_validator/journal_v1.md',
        reason: `В правовом блоке отсутствует обязательный элемент: «${label}».`,
      });
    }
  }
  rules.push({
    ruleId: 'R4_LEGAL_BLOCK',
    title: 'Правовой блок в journal_v1.md',
    passed: r4Errors.length === 0,
    details: 'Правовой блок полный: источники, CC0, маркировка ИИ-контента, отсутствие ПДн.',
    errors: r4Errors,
  });

  // R5_QUEST_GRAPH
  const questFileUsed =
    mode === 'clean' ? '04_quests_dialogs/quests_v1.json' : '06_journal_and_validator/test_broken_quests_v1.json';
  const questData = parsedJsons.get(questFileUsed) as { quests?: QuestItem[] } | undefined;
  const quests = questData?.quests ?? [];
  const r5Errors: { file: string; reason: string }[] = [];
  const seenIds = new Set<string>();
  const byId = new Map<string, QuestItem>();
  const startIds: string[] = [];
  const endIds = new Set<string>();

  for (const q of quests) {
    if (seenIds.has(q.id)) {
      r5Errors.push({ file: questFileUsed, reason: `Найден дубликат id квеста: '${q.id}'.` });
    } else {
      seenIds.add(q.id);
      byId.set(q.id, q);
    }
    if (q.is_start) startIds.push(q.id);
    if (q.is_end) endIds.add(q.id);
  }

  if (startIds.length !== 1) {
    r5Errors.push({
      file: questFileUsed,
      reason: `Должен быть ровно 1 стартовый квест (is_start=true), найдено: ${startIds.length}.`,
    });
  }
  if (endIds.size === 0) {
    r5Errors.push({ file: questFileUsed, reason: 'Не найден ни один конечный квест (is_end=true).' });
  }

  for (const q of quests) {
    if (q.next_id !== null && !byId.has(q.next_id)) {
      r5Errors.push({
        file: questFileUsed,
        reason: `Битый переход в квесте '${q.id}': next_id='${q.next_id}' не существует.`,
      });
    }
    if (!q.is_end && q.next_id === null) {
      r5Errors.push({
        file: questFileUsed,
        reason: `Тупиковый квест '${q.id}': is_end=false, но next_id=null.`,
      });
    }
  }

  if (startIds.length === 1 && endIds.size > 0) {
    const startId = startIds[0];
    const visited = new Set<string>();
    const unlockedItems = new Set<string>();
    const queue = [startId];
    let reachedEnd = false;

    while (queue.length > 0) {
      const curId = queue.shift()!;
      if (visited.has(curId)) continue;
      visited.add(curId);
      const node = byId.get(curId)!;

      if (node.required_item && !unlockedItems.has(node.required_item)) {
        r5Errors.push({
          file: questFileUsed,
          reason: `Квест '${curId}' требует предмет '${node.required_item}', не выданный ранее.`,
        });
      }
      if (node.reward_item?.id) {
        unlockedItems.add(node.reward_item.id);
      }
      if (endIds.has(curId)) reachedEnd = true;
      if (node.next_id && byId.has(node.next_id) && !visited.has(node.next_id)) {
        queue.push(node.next_id);
      }
    }

    if (!reachedEnd) {
      r5Errors.push({
        file: questFileUsed,
        reason: `Конечный квест [${Array.from(endIds).join(', ')}] недостижим из стартового узла '${startId}'.`,
      });
    }
  }

  rules.push({
    ruleId: 'R5_QUEST_GRAPH',
    title: 'Граф квестов и цепочка наград',
    passed: r5Errors.length === 0,
    details:
      r5Errors.length === 0
        ? `Граф квестов (${questFileUsed}) корректен — ${quests.length} узлов, цепочка наград и финал достижимы.`
        : `Обнаружено ${r5Errors.length} критических нарушения в графе квестов (${questFileUsed}).`,
    errors: r5Errors,
  });

  // R6_DIALOG_GRAPH
  const dialogFile = '04_quests_dialogs/dialogs_v1.json';
  const dialogData = parsedJsons.get(dialogFile) as { dialogs?: DialogGroup[] } | undefined;
  const dialogs = dialogData?.dialogs ?? [];
  const r6Errors: { file: string; reason: string }[] = [];
  const globalDialogIds = new Set<string>();
  const allDialogNodes: { id: string; terms_used: string[] }[] = [];

  for (const dlg of dialogs) {
    const localMap = new Map(dlg.nodes.map((n) => [n.id, n]));
    let starts = 0;
    const ends = new Set<string>();
    for (const node of dlg.nodes) {
      if (globalDialogIds.has(node.id)) {
        r6Errors.push({ file: dialogFile, reason: `Дубликат id узла диалога: '${node.id}'.` });
      }
      globalDialogIds.add(node.id);
      allDialogNodes.push(node);
      if (node.is_start) starts++;
      if (node.is_end) ends.add(node.id);
    }
    if (starts !== 1) {
      r6Errors.push({ file: dialogFile, reason: `В диалоге '${dlg.dialog_id}' найдено ${starts} стартовых узлов.` });
    }
    for (const node of dlg.nodes) {
      for (const opt of node.options) {
        if (!localMap.has(opt.next_id)) {
          r6Errors.push({
            file: dialogFile,
            reason: `Битый переход в диалоге '${dlg.dialog_id}', узел '${node.id}': option.next_id='${opt.next_id}'.`,
          });
        }
      }
    }
    const startNode = dlg.nodes.find((n) => n.is_start);
    if (startNode && ends.size > 0) {
      const visited = new Set<string>();
      const queue = [startNode.id];
      let okEnd = false;
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (visited.has(cur)) continue;
        visited.add(cur);
        if (ends.has(cur)) okEnd = true;
        const n = localMap.get(cur);
        for (const opt of n?.options ?? []) {
          if (localMap.has(opt.next_id) && !visited.has(opt.next_id)) queue.push(opt.next_id);
        }
      }
      if (!okEnd) {
        r6Errors.push({ file: dialogFile, reason: `В диалоге '${dlg.dialog_id}' финал недостижим.` });
      }
    }
  }
  rules.push({
    ruleId: 'R6_DIALOG_GRAPH',
    title: 'Граф диалогов и достижимость веток',
    passed: r6Errors.length === 0,
    details: `Граф диалогов (${dialogFile}) корректен — ${dialogs.length} диалога, ${allDialogNodes.length} узлов, все ветки сходятся к финалу.`,
    errors: r6Errors,
  });

  // R7 & R8: World cohesion
  const glossaryEntries = extractGlossaryEntries();
  const glossarySet = new Set(glossaryEntries.map((g) => g.term));
  const r7Errors: { file: string; reason: string }[] = [];
  const usedTerms = new Set<string>();

  for (const q of quests) {
    for (const t of q.terms_used ?? []) {
      usedTerms.add(t);
      if (!glossarySet.has(t)) {
        r7Errors.push({
          file: questFileUsed,
          reason: `Квест '${q.id}' использует термин '${t}', которого нет в 02_texts/glossary_v2.md.`,
        });
      }
    }
  }
  for (const node of allDialogNodes) {
    for (const t of node.terms_used ?? []) {
      usedTerms.add(t);
      if (!glossarySet.has(t)) {
        r7Errors.push({
          file: dialogFile,
          reason: `Узел диалога '${node.id}' использует термин '${t}', которого нет в 02_texts/glossary_v2.md.`,
        });
      }
    }
  }
  rules.push({
    ruleId: 'R7_WORLD_COHESION_TERMS',
    title: 'Связность мира: сверка terms_used с глоссарием',
    passed: r7Errors.length === 0,
    details:
      r7Errors.length === 0
        ? `Все термины из квестов и диалогов (${usedTerms.size} уник.) найдены в glossary_v2.md.`
        : `Найдены неканоничные термины вне glossary_v2.md (${r7Errors.length}).`,
    errors: r7Errors,
  });

  const contextText = fileMap.get('01_context/context_v1.md')?.content ?? '';
  const inContext = Array.from(glossarySet).filter((t) => contextText.includes(t));
  const inQd = Array.from(glossarySet).filter((t) => usedTerms.has(t));
  const contextCoveragePct = glossarySet.size ? Math.round((inContext.length / glossarySet.size) * 1000) / 10 : 0;
  const qdCoveragePct = glossarySet.size ? Math.round((inQd.length / glossarySet.size) * 1000) / 10 : 0;

  const r8Errors: { file: string; reason: string }[] = [];
  if (contextCoveragePct < 70) {
    r8Errors.push({
      file: '01_context/context_v1.md',
      reason: `Низкое покрытие глоссария в context_v1.md: ${contextCoveragePct}% (< 70%).`,
    });
  }
  if (qdCoveragePct < 80) {
    r8Errors.push({
      file: '04_quests_dialogs/',
      reason: `Низкое покрытие глоссария в квестах/диалогах: ${qdCoveragePct}% (< 80%).`,
    });
  }
  rules.push({
    ruleId: 'R8_WORLD_COHESION_COVERAGE',
    title: 'Связность мира: покрытие глоссария',
    passed: r8Errors.length === 0,
    details: `Связность мира подтверждена — context_v1.md покрывает ${contextCoveragePct.toFixed(1)}% глоссария, квесты/диалоги — ${qdCoveragePct.toFixed(1)}%.`,
    errors: r8Errors,
  });

  const allErrors = rules.flatMap((r) => r.errors.map((e) => ({ ruleId: r.ruleId, ...e })));
  const exitCode: 0 | 1 = allErrors.length === 0 ? 0 : 1;

  const lines: string[] = [
    '========================================================================',
    'ОТЧЁТ ВАЛИДАТОРА GRIDSHIFT: AI TACTICS | Корень: artifacts_package',
    '========================================================================',
  ];
  for (const r of rules) {
    if (r.passed) {
      lines.push(`  [OK]   ${r.ruleId}: ${r.details}`);
    }
  }
  if (allErrors.length > 0) {
    lines.push('------------------------------------------------------------------------');
    lines.push(`ОБНАРУЖЕНО ОШИБОК: ${allErrors.length}`);
    for (const err of allErrors) {
      lines.push(`  [FAIL] [${err.ruleId}] ${err.file} -> ${err.reason}`);
    }
    lines.push('========================================================================');
    lines.push('ИТОГ: ПРОВЕРКА НЕ ПРОЙДЕНА (EXIT CODE 1)');
  } else {
    lines.push('------------------------------------------------------------------------');
    lines.push(
      `Сводка: папок=6 | версион. артефактов=${versionedCandidates.length} | JSON=${jsonFiles.length} | терминов=${glossarySet.size} | квестов=${quests.length} | узлов диалогов=${allDialogNodes.length} | покрытие глоссария: context=${contextCoveragePct.toFixed(1)}%, quests/dialogs=${qdCoveragePct.toFixed(1)}%`
    );
    lines.push('========================================================================');
    lines.push('ИТОГ: ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО (EXIT CODE 0)');
  }

  return {
    exitCode,
    mode,
    questFileUsed,
    rules,
    totalErrors: allErrors.length,
    stats: {
      folders: REQUIRED_DIRS.length,
      versionedArtifacts: versionedCandidates.length,
      jsonFiles: jsonFiles.length,
      glossaryTerms: glossarySet.size,
      questsCount: quests.length,
      dialogNodes: allDialogNodes.length,
      contextCoveragePct,
      qdCoveragePct,
    },
    terminalOutput: lines.join('\n'),
  };
}
