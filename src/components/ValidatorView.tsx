import { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, FileCode2, Play } from 'lucide-react';
import { runClientValidator } from '../utils/clientValidator';

interface ValidatorViewProps {
  onOpenValidatorSource: () => void;
}

export function ValidatorView({ onOpenValidatorSource }: ValidatorViewProps) {
  const [mode, setMode] = useState<'clean' | 'broken'>('clean');
  const [runCounter, setRunCounter] = useState(1);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const result = useMemo(() => {
    void runCounter;
    return runClientValidator(mode);
  }, [mode, runCounter]);

  const cliCommand =
    mode === 'clean'
      ? 'python3 06_journal_and_validator/validator.py .'
      : 'python3 06_journal_and_validator/validator.py . --quest-file 06_journal_and_validator/test_broken_quests_v1.json';

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Control Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              06_journal_and_validator/validator.py · Python 3 stdlib · 8 правил проверки
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              Автоматический валидатор проекта
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Переключайте режим между рабочим графом <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">quests_v1.json</code> и
              намеренно сломанной фикстурой <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">test_broken_quests_v1.json</code>,
              чтобы показать на защите и зелёный прогон, и отлов ошибок.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
              <button
                type="button"
                onClick={() => setMode('clean')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'clean'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Основной пакет (OK)
              </button>
              <button
                type="button"
                onClick={() => setMode('broken')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'broken'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Битый JSON (Тест отказа)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRunCounter((c) => c + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Запустить проверку</span>
            </button>

            <button
              type="button"
              onClick={onOpenValidatorSource}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Код validator.py</span>
            </button>
          </div>
        </div>

        {/* Copyable CLI line */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-900 text-slate-100 px-4 py-3 font-mono text-xs">
          <div className="overflow-x-auto whitespace-nowrap">
            <span className="text-slate-500 select-none">$ </span>
            <span>{cliCommand}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCommand}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-sans font-medium text-slate-200 bg-slate-800 rounded hover:bg-slate-700 shrink-0"
          >
            {copiedCmd ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Копировать команду</span>
              </>
            )}
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Итог прогона</div>
            <div
              className={`text-base font-semibold mt-1 flex items-center gap-1.5 ${
                result.exitCode === 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {result.exitCode === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Пройдено (EXIT 0)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Отказ (EXIT 1)</span>
                </>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Найдено ошибок</div>
            <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.totalErrors}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Проверено артефактов</div>
            <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.stats.versionedArtifacts} файлов · {result.stats.folders} папок
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Покрытие глоссария</div>
            <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.stats.contextCoveragePct}% / {result.stats.qdCoveragePct}%
            </div>
          </div>
        </div>
      </section>

      {/* Rule-by-Rule Table */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Детализация по 8 правилам валидации
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="px-6 py-3 font-medium">Код правила</th>
                <th className="px-6 py-3 font-medium">Проверка</th>
                <th className="px-6 py-3 font-medium">Статус</th>
                <th className="px-6 py-3 font-medium">Результат / Диагностика</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {result.rules.map((rule) => (
                <tr key={rule.ruleId} className="align-top hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {rule.ruleId}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                    {rule.title}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    {rule.passed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Пройдено</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Ошибка ({rule.errors.length})</span>
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-slate-700 leading-relaxed">
                    {rule.passed ? (
                      <span>{rule.details}</span>
                    ) : (
                      <ul className="space-y-1.5">
                        {rule.errors.map((err, eIdx) => (
                          <li key={eIdx} className="text-xs text-red-800">
                            <span className="font-mono font-medium">{err.file}</span> — {err.reason}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Console Log Output */}
      <section className="rounded-lg border border-slate-200 bg-slate-950 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Консольный вывод validator.py ({result.questFileUsed})</span>
          <span className={result.exitCode === 0 ? 'text-emerald-400' : 'text-red-400'}>
            EXIT CODE {result.exitCode}
          </span>
        </div>
        <pre className="p-5 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto whitespace-pre">
          {result.terminalOutput}
        </pre>
      </section>
    </div>
  );
}
