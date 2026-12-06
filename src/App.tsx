import { useState } from 'react';
import { Download } from 'lucide-react';
import { ARTIFACT_FILES, TEAM_MEMBERS } from './data/artifacts';
import { buildZipBlob, triggerDownload } from './utils/zipBuilder';
import { ArtifactsView } from './components/ArtifactsView';
import { MediaTeaserView } from './components/MediaTeaserView';
import { GraphExplorerView } from './components/GraphExplorerView';
import { ValidatorView } from './components/ValidatorView';
import { PresentationDeckView } from './components/PresentationDeckView';

type TabKey = 'artifacts' | 'media' | 'graphs' | 'validator' | 'slides';

const NAV_TABS: { key: TabKey; label: string }[] = [
  { key: 'artifacts', label: 'Артефакты' },
  { key: 'media', label: 'Концепт и тизер' },
  { key: 'graphs', label: 'Графы и логика' },
  { key: 'validator', label: 'Валидатор' },
  { key: 'slides', label: 'Презентация' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('artifacts');
  const [artifactInitialFile, setArtifactInitialFile] = useState<string | undefined>(undefined);

  const handleDownloadArchive = () => {
    const zipBlob = buildZipBlob(
      ARTIFACT_FILES.map((f) => ({
        path: `gridshift_project_1227/${f.path}`,
        content: f.content,
      }))
    );
    triggerDownload('gridshift_ai_tactics_1227_artifacts.zip', zipBlob, 'application/zip');
  };

  const handleJumpToValidatorSource = () => {
    setArtifactInitialFile('validator_py');
    setActiveTab('artifacts');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('artifacts')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-slate-700 transition-colors"
          >
            GridShift: AI Tactics
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Разделы проекта"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-slate-900 border-amber-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadArchive}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Скачать архив (.zip)</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-5 text-xs font-medium">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-slate-900 border-amber-600'
                      : 'text-slate-600 border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Compact Project Context Strip */}
        <section className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-slate-500">
              Курс «Технологии интеллектуальной генерации контента» · Группа 1227
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Пакет артефактов защиты GridShift: AI Tactics
            </h1>
            <p className="text-sm text-slate-600">
              Команда: {TEAM_MEMBERS.join(' · ')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-left sm:text-right">
            <div>
              <div className="text-xs text-slate-500">Структура</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                6 папок · 13 файлов
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Глоссарий v2</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                15 терминов (100%)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Сюжет и JSON</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                3 квеста · 2 диалога
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">validator.py</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700">
                8 правил · EXIT 0
              </div>
            </div>
          </div>
        </section>

        {/* Active Section */}
        {activeTab === 'artifacts' && (
          <ArtifactsView key={artifactInitialFile || 'default'} initialFileId={artifactInitialFile} />
        )}
        {activeTab === 'media' && <MediaTeaserView />}
        {activeTab === 'graphs' && <GraphExplorerView />}
        {activeTab === 'validator' && (
          <ValidatorView onOpenValidatorSource={handleJumpToValidatorSource} />
        )}
        {activeTab === 'slides' && <PresentationDeckView />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>GridShift: AI Tactics · Группа 1227 · Маркировка ИИ-контента и лицензии зафиксированы в 06_journal_and_validator/journal_v1.md</span>
          <span>ПДн не собираются · Музыка тизера CC0</span>
        </div>
      </footer>
    </div>
  );
}
