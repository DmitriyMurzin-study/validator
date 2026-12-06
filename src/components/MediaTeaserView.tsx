import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CONCEPT_ARTS, STYLE_ANCHOR_PROMPT, TEASER_FRAMES } from '../data/artifacts';

export function MediaTeaserView() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const lastSpokenFrameRef = useRef<string | null>(null);

  const TOTAL_DURATION = 22;

  const activeFrame =
    TEASER_FRAMES.find((f) => elapsedSec >= f.startSec && elapsedSec < f.endSec) ??
    TEASER_FRAMES[TEASER_FRAMES.length - 1];
  const activeArt = CONCEPT_ARTS[activeFrame.artIndex];

  // Timer loop for 22-second teaser preview
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = Math.round((prev + 0.1) * 10) / 10;
        if (next >= TOTAL_DURATION) {
          setIsPlaying(false);
          return TOTAL_DURATION;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  // Trigger optional Russian speech synthesis preview for active frame
  useEffect(() => {
    if (!isPlaying || !voiceEnabled) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    if (activeFrame.id !== lastSpokenFrameRef.current) {
      lastSpokenFrameRef.current = activeFrame.id;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (activeFrame.voiceText) {
          const utterance = new SpeechSynthesisUtterance(activeFrame.voiceText);
          utterance.lang = 'ru-RU';
          utterance.rate = 0.95;
          utterance.pitch = 0.85;
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  }, [activeFrame, isPlaying, voiceEnabled]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (elapsedSec >= TOTAL_DURATION) {
      setElapsedSec(0);
      lastSpokenFrameRef.current = null;
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSec(0);
    lastSpokenFrameRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleJumpToFrame = (startSec: number) => {
    setElapsedSec(startSec);
    lastSpokenFrameRef.current = null;
  };

  const handleCopyPrompt = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore
    }
  };

  const formatTime = (sec: number) => {
    const whole = Math.floor(sec);
    const tenths = Math.floor((sec - whole) * 10);
    return `00:${String(whole).padStart(2, '0')}.${tenths}`;
  };

  return (
    <div className="space-y-10">
      {/* Interactive 22-Second Storyboard Teaser Theater */}
      <section className="rounded-lg border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">
              05_multimedia/teaser_and_voice_v1.md · 22 секунды · Yandex SpeechKit + CC0 Ambient
            </div>
            <h2 className="text-lg font-semibold text-white mt-0.5">
              Интерактивная раскадровка тизера
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-amber-600 text-white rounded-md hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Пауза' : elapsedSec >= TOTAL_DURATION ? 'Повторить' : 'Воспроизвести тизер'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              title="Сбросить в начало"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сначала</span>
            </button>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span>{voiceEnabled ? 'Озвучка вкл.' : 'Без звука'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] items-stretch">
          {/* Video Canvas */}
          <div className="relative aspect-video lg:aspect-auto lg:min-h-[400px] bg-slate-900 overflow-hidden">
            {!failedImages[activeArt.id] ? (
              <img
                src={activeArt.imageSrc}
                alt={activeArt.alt}
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((prev) => ({ ...prev, [activeArt.id]: true }))}
                className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                  isPlaying ? 'scale-105' : 'scale-100'
                } ${activeFrame.isPackshot ? 'opacity-25' : 'opacity-100'}`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-400 text-sm p-8">
                {activeArt.title}
              </div>
            )}

            {/* Contrast Scrim for Subtitles */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent pointer-events-none" />

            {/* Top timecode */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs font-mono text-slate-200">
              <span className="bg-slate-950/75 px-2.5 py-1 rounded tabular-nums">
                {formatTime(elapsedSec)} / 00:22.0
              </span>
              <span className="bg-slate-950/75 px-2.5 py-1 rounded">
                {activeFrame.musicDb}
              </span>
            </div>

            {/* Subtitles / Packshot */}
            {activeFrame.isPackshot ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                <p className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                  {activeFrame.subtitleTitle}
                </p>
                <p className="text-sm text-amber-400 mt-2 font-medium">
                  {activeFrame.subtitleBody}
                </p>
              </div>
            ) : (
              <div className="absolute bottom-6 left-6 right-6 text-center">
                <p className="text-xs font-mono text-amber-400 tracking-wide">
                  {activeFrame.subtitleTitle}
                </p>
                <p className="text-lg md:text-xl font-semibold text-white mt-1 max-w-2xl mx-auto">
                  {activeFrame.subtitleBody}
                </p>
              </div>
            )}
          </div>

          {/* Right Storyboard Cue Sheet */}
          <div className="border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-950 flex flex-col justify-between">
            <div className="divide-y divide-slate-800/80">
              {TEASER_FRAMES.map((frame) => {
                const selected = frame.id === activeFrame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => handleJumpToFrame(frame.startSec)}
                    className={`w-full text-left px-5 py-3.5 transition-colors ${
                      selected ? 'bg-slate-900' : 'hover:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className={selected ? 'text-amber-400 font-medium' : 'text-slate-400'}>
                        {frame.timecode}
                      </span>
                      <span className="text-slate-500">{frame.voiceFile ?? 'Пэкшот'}</span>
                    </div>
                    <div className="text-sm font-medium text-white mt-1">{frame.title}</div>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                      {frame.voiceText ?? frame.sfxNote}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Scrubber Bar */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/60">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Шкала монтажа</span>
                <span className="font-mono tabular-nums">{Math.round((elapsedSec / TOTAL_DURATION) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={TOTAL_DURATION}
                step={0.1}
                value={elapsedSec}
                onChange={(e) => {
                  setElapsedSec(parseFloat(e.target.value));
                  lastSpokenFrameRef.current = null;
                }}
                aria-label="Перемотка тизера по секундам"
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Style Anchor & 4 Concept Arts Gallery */}
      <section className="space-y-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="text-xs text-slate-500">03_art/art_prompts_v1.md · Единый стилевой якорь (EN)</div>
              <h2 className="text-xl font-semibold text-slate-900 mt-1">
                Четыре концепт-арта в едином стиле
              </h2>
              <p className="text-sm text-slate-600 mt-2 font-mono leading-relaxed bg-slate-50 border border-slate-200 rounded-md p-3.5">
                {STYLE_ANCHOR_PROMPT}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyPrompt('style_anchor', STYLE_ANCHOR_PROMPT)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiedKey === 'style_anchor' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копировать стиль</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONCEPT_ARTS.map((art) => (
            <article key={art.id} className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
              <div className="aspect-video bg-slate-900 relative overflow-hidden">
                {!failedImages[art.id] ? (
                  <img
                    src={art.imageSrc}
                    alt={art.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [art.id]: true }))}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm p-6">
                    {art.title}
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">{art.role}</div>
                  <h3 className="text-base font-semibold text-slate-900 mt-1">
                    {art.index}. {art.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2">
                    Термины: {art.terms.join(' · ')}
                  </p>
                  <p className="text-xs font-mono text-slate-600 mt-3 leading-relaxed bg-slate-50 border border-slate-200 rounded p-3">
                    {art.prompt}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(art.id, art.prompt)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
                  >
                    {copiedKey === art.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Промпт скопирован</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Копировать промпт</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
