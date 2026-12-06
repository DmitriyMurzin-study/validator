import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileJson, FileText, FolderOpen, Search } from 'lucide-react';
import { ARTIFACT_FILES, type ArtifactFile } from '../data/artifacts';
import { triggerDownload } from '../utils/zipBuilder';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ArtifactsViewProps {
  initialFileId?: string;
}

const FOLDER_ORDER = [
  { key: '01_context', label: '01_context' },
  { key: '02_texts', label: '02_texts' },
  { key: '03_art', label: '03_art' },
  { key: '04_quests_dialogs', label: '04_quests_dialogs' },
  { key: '05_multimedia', label: '05_multimedia' },
  { key: '06_journal_and_validator', label: '06_journal_and_validator' },
  { key: 'root', label: 'Презентация (корень)' },
];

export function ArtifactsView({ initialFileId }: ArtifactsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(initialFileId || ARTIFACT_FILES[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ARTIFACT_FILES;
    return ARTIFACT_FILES.filter(
      (f) =>
        f.filename.toLowerCase().includes(q) ||
        f.folder.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeFile: ArtifactFile =
    ARTIFACT_FILES.find((f) => f.id === selectedId) ?? ARTIFACT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored silently if blocked in sandbox
    }
  };

  const handleDownloadFile = () => {
    const mime =
      activeFile.format === 'json'
        ? 'application/json;charset=utf-8'
        : 'text/plain;charset=utf-8';
    triggerDownload(activeFile.filename, activeFile.content, mime);
  };

  const renderFormatIcon = (format: ArtifactFile['format']) => {
    if (format === 'json') return <FileJson className="w-4 h-4 shrink-0 text-amber-700" />;
    if (format === 'python') return <FileCode2 className="w-4 h-4 shrink-0 text-slate-700" />;
    return <FileText className="w-4 h-4 shrink-0 text-slate-500" />;
  };

  const lineCount = activeFile.content.split('\n').length;
  const charCount = activeFile.content.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
      {/* Left Directory Sidebar */}
      <aside className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="p-3.5 border-b border-slate-200">
          <label htmlFor="artifact-search" className="sr-only">
            Поиск по файлам и содержимому
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="artifact-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по файлам и тексту..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto divide-y divide-slate-100">
          {FOLDER_ORDER.map((folder) => {
            const items = filteredFiles.filter((f) => f.folder === folder.key);
            if (items.length === 0) return null;

            return (
              <div key={folder.key} className="p-3">
                <div className="flex items-center gap-2 px-2 pb-1.5 text-xs font-medium text-slate-500">
                  <FolderOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate font-mono">{folder.label}</span>
                </div>
                <div className="space-y-0.5">
                  {items.map((file) => {
                    const isActive = file.id === activeFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedId(file.id)}
                        className={`w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-sm transition-colors ${
                          isActive
                            ? 'bg-slate-900 text-white font-medium'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className={isActive ? 'opacity-90' : ''}>{renderFormatIcon(file.format)}</span>
                        <span className="truncate font-mono text-[13px]">{file.filename}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredFiles.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-500">
              Ничего не найдено по запросу «{searchQuery}».
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  Сбросить поиск
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Document Viewer */}
      <section className="rounded-lg border border-slate-200 bg-white min-w-0">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500 flex items-center gap-2 flex-wrap">
              <span>{activeFile.path}</span>
              <span aria-hidden="true">·</span>
              <span>Версия {activeFile.version}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lineCount} строк</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{charCount} симв.</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-1">{activeFile.filename}</h2>
            <p className="text-sm text-slate-600 mt-0.5">{activeFile.summary}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {activeFile.format === 'markdown' && (
              <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('rendered')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'rendered'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Документ
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('raw')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'raw'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Исходник
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копировать</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Скачать файл</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeFile.format === 'markdown' && viewMode === 'rendered' ? (
            <MarkdownRenderer content={activeFile.content} />
          ) : (
            <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 font-mono text-[13px] leading-relaxed overflow-x-auto whitespace-pre">
              {activeFile.content}
            </pre>
          )}
        </div>
      </section>
    </div>
  );
}
