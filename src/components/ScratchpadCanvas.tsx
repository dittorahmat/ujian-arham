import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2 } from 'lucide-react';

const PEN_COLORS = [
  { id: 'slate', label: 'Tinta Hitam', hex: '#0F172A' },
  { id: 'sky', label: 'Tinta Biru', hex: '#0284C7' },
  { id: 'red', label: 'Tinta Merah', hex: '#DC2626' },
];

export function ScratchpadCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState<string>(PEN_COLORS[0].hex);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize crisp canvas resolution once
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 320;
    const height = 280;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = 320 / rect.width;
    const scaleY = 280 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCoords(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, tool === 'eraser' ? 7 : 1.4, 0, Math.PI * 2);
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = color;
    }
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const pt = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 16;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
    }
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTool('pen');
                setColor(item.hex);
              }}
              aria-label={item.label}
              aria-pressed={tool === 'pen' && color === item.hex}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors sm:h-8 sm:w-8 ${
                tool === 'pen' && color === item.hex
                  ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: item.hex }}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTool('eraser')}
            aria-label="Penghapus coretan"
            aria-pressed={tool === 'eraser'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:h-8 sm:px-2.5 ${
              tool === 'eraser'
                ? 'border-sky-600 bg-sky-50 text-sky-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Hapus
          </button>
        </div>

        <button
          type="button"
          onClick={handleClear}
          aria-label="Bersihkan seluruh kertas coretan"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 whitespace-nowrap shrink-0 sm:h-8 sm:px-2.5"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Bersihkan
        </button>
      </div>

      <div
        className="relative overflow-hidden rounded-xl border border-slate-200 bg-white"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(226,232,240,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.55) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <canvas
          ref={canvasRef}
          data-testid="scratchpad-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-[240px] w-full cursor-crosshair touch-none sm:h-[260px]"
        />
      </div>

      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <PenTool className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        Gunakan kotak berpetak ini untuk membuat pohon faktor, menghitung KPK &amp; FPB, atau mengubah pecahan.
      </p>
    </div>
  );
}
