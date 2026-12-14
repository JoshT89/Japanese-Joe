import React, { useRef, useState, useEffect, useCallback } from 'react';
import { RotateCcw, Eye, EyeOff, Sparkles } from 'lucide-react';

interface KanaDrawCanvasProps {
  char: string;
  strokeCount: number;
  strokeHint: string;
  darkMode: boolean;
  onPracticeComplete?: () => void;
}

export const KanaDrawCanvas: React.FC<KanaDrawCanvasProps> = ({
  char,
  strokeCount,
  strokeHint,
  darkMode,
  onPracticeComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGhost, setShowGhost] = useState(true);
  const [strokesDrawn, setStrokesDrawn] = useState(0);
  const [celebrated, setCelebrated] = useState(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokesDrawn(0);
    setCelebrated(false);
  }, []);

  useEffect(() => {
    clearCanvas();
  }, [char, clearCanvas]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCoords(e);
    lastPointRef.current = pt;
    setIsDrawing(true);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.fillStyle = darkMode ? '#F5F1E8' : '#1B1F2A';
      ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPointRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = darkMode ? '#F5F1E8' : '#1B1F2A';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPointRef.current = null;
    setStrokesDrawn((prev) => {
      const next = prev + 1;
      if (next >= strokeCount && !celebrated) {
        setCelebrated(true);
        onPracticeComplete?.();
      }
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-semibold text-[var(--ink-secondary)]">
          Trace with your finger · <span className="text-[#D94126] dark:text-[#F05A3F]">{strokeCount} {strokeCount === 1 ? 'stroke' : 'strokes'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGhost((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--ink-secondary)] active:scale-95 transition"
          >
            {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Guide
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--ink-secondary)] active:scale-95 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[230px] aspect-square rounded-2xl bg-[var(--bg-card)] border-2 border-dashed border-[var(--border-soft)] overflow-hidden select-none">
        {/* Calligraphy crosshair guides */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-full h-px border-t border-dashed border-[#D94126]/20" />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-full w-px border-l border-dashed border-[#D94126]/20" />
        </div>

        {/* Ghost Kana Watermark */}
        {showGhost && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-jp text-[152px] leading-none font-medium text-[var(--ink-primary)] opacity-[0.11] select-none">
              {char}
            </span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className="relative z-10 w-full h-full cursor-crosshair"
        />

        {celebrated && (
          <div className="pointer-events-none absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 rounded-full bg-[#2E7D5B] px-2.5 py-1 text-[11px] font-bold text-white shadow animate-pop">
            <Sparkles className="w-3 h-3" />
            Nice brush! +5 XP
          </div>
        )}
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
        <span className="font-semibold text-[var(--ink-primary)]">Stroke tip:</span> {strokeHint}
      </p>
      {strokesDrawn > 0 && (
        <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">
          Strokes drawn: <span className="font-bold text-[var(--ink-primary)]">{strokesDrawn}</span> / {strokeCount}
        </div>
      )}
    </div>
  );
};
