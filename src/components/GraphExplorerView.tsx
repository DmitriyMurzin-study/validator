import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import {
  extractGlossaryEntries,
  PARSED_DIALOGS,
  PARSED_QUESTS,
} from '../data/artifacts';

export function GraphExplorerView() {
  const [selectedQuestId, setSelectedQuestId] = useState(PARSED_QUESTS.quests[0].id);
  const [activeDialogIdx, setActiveDialogIdx] = useState(0);
  const [currentNodeId, setCurrentNodeId] = useState(PARSED_DIALOGS.dialogs[0].nodes[0].id);
  const [historyIds, setHistoryIds] = useState<string[]>([PARSED_DIALOGS.dialogs[0].nodes[0].id]);
  const [glossaryFilter, setGlossaryFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Все');

  const glossaryEntries = useMemo(() => extractGlossaryEntries(), []);
  const categories = useMemo(
    () => ['Все', ...Array.from(new Set(glossaryEntries.map((e) => e.category)))],
    [glossaryEntries]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossaryFilter.trim().toLowerCase();
    return glossaryEntries.filter((entry) => {
      const catOk = categoryFilter === 'Все' || entry.category === categoryFilter;
      const queryOk =
        !q ||
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [glossaryEntries, glossaryFilter, categoryFilter]);

  const activeQuest =
    PARSED_QUESTS.quests.find((q) => q.id === selectedQuestId) ?? PARSED_QUESTS.quests[0];

  const activeDialog = PARSED_DIALOGS.dialogs[activeDialogIdx];
  const currentNode =
    activeDialog.nodes.find((n) => n.id === currentNodeId) ?? activeDialog.nodes[0];

  const handleSwitchDialog = (idx: number) => {
    setActiveDialogIdx(idx);
    const start = PARSED_DIALOGS.dialogs[idx].nodes.find((n) => n.is_start) ?? PARSED_DIALOGS.dialogs[idx].nodes[0];
    setCurrentNodeId(start.id);
    setHistoryIds([start.id]);
  };

  const handleChooseOption = (nextId: string) => {
    setCurrentNodeId(nextId);
    setHistoryIds((prev) => [...prev, nextId]);
  };

  const handleResetDialog = () => {
    const start = activeDialog.nodes.find((n) => n.is_start) ?? activeDialog.nodes[0];
    setCurrentNodeId(start.id);
    setHistoryIds([start.id]);
  };

  return (
    <div className="space-y-10">
      {/* 1. Quest Chain Visualizer */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <div className="text-xs text-slate-500">
            04_quests_dialogs/quests_v1.json · Связанная цепочка наград
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mt-1">
            Граф из трёх квестов пролога
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Награда каждого задания служит обязательным ключом старта следующего узла — эта связь проверяется правилом R5_QUEST_GRAPH.
          </p>
        </div>

        {/* 3-Node Horizontal Flow */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 items-stretch">
          {PARSED_QUESTS.quests.map((q, idx) => {
            const isSelected = q.id === activeQuest.id;
            return (
              <div key={q.id} className="contents">
                <button
                  type="button"
                  onClick={() => setSelectedQuestId(q.id)}
                  className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400'
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-mono ${
                        isSelected ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    >
                      {q.id} · {q.is_start ? 'Старт' : q.is_end ? 'Финал' : 'Этап 2'}
                    </div>
                    <div className="text-base font-semibold mt-1">{q.title}</div>
                    <p
                      className={`text-xs mt-2 leading-relaxed ${
                        isSelected ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {q.goal}
                    </p>
                  </div>
                  <div
                    className={`mt-4 pt-3 border-t text-xs font-mono ${
                      isSelected
                        ? 'border-slate-800 text-slate-300'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Награда: {q.reward_item.id}
                  </div>
                </button>

                {idx < PARSED_QUESTS.quests.length - 1 && (
                  <div className="hidden lg:flex items-center justify-center text-slate-400 px-1">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Quest Details */}
        <div className="border-t border-slate-200 pt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-mono text-slate-500">
              Выбранный узел: {activeQuest.id} · Требует: {activeQuest.required_item ?? 'нет (стартовый)'} · Переход: {activeQuest.next_id ?? 'финал цепочки'}
            </div>
            <h3 className="text-base font-semibold text-slate-900">Шаги выполнения</h3>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
              {(activeQuest.steps ?? []).map((step, sIdx) => (
                <li key={sIdx}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-medium text-emerald-700">Условие успеха</div>
              <p className="text-slate-700 mt-1 leading-relaxed">{activeQuest.success_condition}</p>
            </div>
            <div>
              <div className="text-xs font-medium text-red-700">Условие провала</div>
              <p className="text-slate-700 mt-1 leading-relaxed">{activeQuest.fail_condition}</p>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Награда</div>
              <p className="text-slate-900 font-medium mt-1">{activeQuest.reward_item.name}</p>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Термины глоссария ({activeQuest.terms_used.length})</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {activeQuest.terms_used.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Playable Branching Dialog Simulator */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              04_quests_dialogs/dialogs_v1.json · NPC: {PARSED_DIALOGS.npc.name} ({PARSED_DIALOGS.npc.traits.join(', ')})
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              Симулятор ветвящихся диалогов
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
              {PARSED_DIALOGS.dialogs.map((dlg, idx) => (
                <button
                  key={dlg.dialog_id}
                  type="button"
                  onClick={() => handleSwitchDialog(idx)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    activeDialogIdx === idx
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Диалог {idx + 1}: {dlg.title}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetDialog}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Начать заново</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
          {/* Active Dialog Box */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500">
                <span>Узел: {currentNode.id}</span>
                <span>
                  {currentNode.is_start
                    ? 'Вступление'
                    : currentNode.is_end
                      ? 'Принятие квеста (финал)'
                      : 'Детализация'}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-2">
                {currentNode.speaker}
              </div>
              <p className="text-[15px] text-slate-800 mt-2 leading-relaxed">
                «{currentNode.text}»
              </p>
              <p className="text-xs text-slate-500 mt-3">
                Термины узла: {currentNode.terms_used.join(' · ')}
              </p>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200">
              {currentNode.options.length > 0 ? (
                <>
                  <div className="text-xs font-medium text-slate-500">Ответы игрока (Оператор):</div>
                  {currentNode.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChooseOption(opt.next_id)}
                      className="w-full text-left px-4 py-3 rounded-md bg-white border border-slate-200 text-sm text-slate-900 hover:border-amber-600 hover:bg-amber-50/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs font-mono text-slate-400 shrink-0">
                        -&gt; {opt.next_id}
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-medium text-emerald-700">
                    Диалог завершён · Активирован квест {activeDialog.linked_quest_id}
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDialog}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
                  >
                    Проверить другую ветку
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Node Map Summary */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-slate-500">
              Пройденный маршрут: <span className="font-mono text-slate-800">{historyIds.join(' -> ')}</span>
            </div>
            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white overflow-hidden">
              {activeDialog.nodes.map((node) => {
                const isCurrent = node.id === currentNode.id;
                const isVisited = historyIds.includes(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setCurrentNodeId(node.id)}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center justify-between gap-3 ${
                      isCurrent ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`font-mono text-xs ${isCurrent ? 'text-amber-400' : 'text-slate-500'}`}>
                        {node.id}
                      </div>
                      <div className="truncate mt-0.5 text-xs opacity-90">{node.text}</div>
                    </div>
                    <span className={`text-xs shrink-0 ${isCurrent ? 'text-slate-200' : 'text-slate-400'}`}>
                      {node.is_start ? 'Старт' : node.is_end ? 'Конец' : isVisited ? 'Пройден' : 'Ветка'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Glossary Reference Table */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              02_texts/glossary_v2.md · {glossaryEntries.length} каноничных терминов · 100% покрытие
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">Единый глоссарий мира</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={glossaryFilter}
                onChange={(e) => setGlossaryFilter(e.target.value)}
                placeholder="Фильтр терминов..."
                className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="px-6 py-3 font-medium">Термин</th>
                <th className="px-6 py-3 font-medium">Категория</th>
                <th className="px-6 py-3 font-medium">Определение</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredGlossary.map((entry) => (
                <tr key={entry.term} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    {entry.term}
                  </td>
                  <td className="px-6 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {entry.category}
                  </td>
                  <td className="px-6 py-3 text-slate-700 leading-relaxed">{entry.definition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
