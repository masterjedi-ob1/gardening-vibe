'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Camera,
  Loader2,
  X,
  AlertCircle,
  CheckCircle2,
  Leaf,
  ScanEye,
} from 'lucide-react';

interface DiagnosisResult {
  plant: string;
  health: string;
  confidence: number;
  summary: string;
  advice: string;
  flags: string[];
  model: string;
}

const HEALTH_CONFIG: Record<
  string,
  { color: string; icon: typeof CheckCircle2; label: string }
> = {
  healthy: {
    color: 'text-garden-700 bg-garden-50/80 border-garden-200',
    icon: CheckCircle2,
    label: 'Healthy',
  },
  stressed: {
    color: 'text-soil-700 bg-peach/40 border-peach',
    icon: AlertCircle,
    label: 'Stressed',
  },
  diseased: {
    color: 'text-red-800 bg-red-50/80 border-red-200',
    icon: AlertCircle,
    label: 'Diseased',
  },
  'pest-damaged': {
    color: 'text-soil-800 bg-soil-100/80 border-soil-200',
    icon: AlertCircle,
    label: 'Pest damage',
  },
  'nutrient-deficient': {
    color: 'text-soil-700 bg-soil-50/80 border-soil-200',
    icon: AlertCircle,
    label: 'Nutrient deficiency',
  },
  unknown: {
    color: 'text-ink/70 bg-white/70 border-mist',
    icon: Leaf,
    label: 'Unknown',
  },
};

export default function DiagnosePage() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  }

  function reset() {
    setPhoto(null);
    setPreview(null);
    setResult(null);
    setError(null);
  }

  async function diagnose() {
    if (!photo) return;
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('photo', photo);
      const res = await fetch('/api/diagnose', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyse photo.');
    } finally {
      setLoading(false);
    }
  }

  const hConfig = result ? (HEALTH_CONFIG[result.health] ?? HEALTH_CONFIG.unknown) : null;

  return (
    <div className="max-w-xl mx-auto w-full px-4 py-10 md:py-14 space-y-6">
      <div className="text-center space-y-2 animate-fade-in">
        <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-zen-100 text-forest">
          <ScanEye className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-forest-deep">
          AI Diagnostician
        </h1>
        <p className="text-ink/55">
          Snap a photo — the Green Thumb will take a mindful look
        </p>
        <p className="text-xs text-ink/40">Qwen2.5-VL vision · Claude fallback</p>
      </div>

      {!preview ? (
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full h-64 rounded-2xl glass border-2 border-dashed border-garden-200 hover:border-wasabi hover:bg-white/85 transition-colors duration-200 flex flex-col items-center justify-center gap-4 text-ink/50 hover:text-forest cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zen-500"
        >
          <span className="flex items-center justify-center h-16 w-16 rounded-full bg-zen-50 text-forest animate-breathe">
            <Camera className="h-7 w-7" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-serif text-lg text-ink/80">
              Tap to take or choose a photo
            </span>
            <span className="block text-xs mt-1">JPG, PNG, or WebP up to 10 MB</span>
          </span>
        </button>
      ) : (
        <div className="space-y-4 animate-fade-in">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Plant photo"
              className="w-full max-h-80 object-cover rounded-2xl shadow-ambient-lg"
            />
            <button
              onClick={reset}
              aria-label="Remove photo"
              className="absolute top-3 right-3 bg-forest-deep/60 text-white rounded-full p-2 hover:bg-forest-deep/80 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!result && (
            <Button onClick={diagnose} disabled={loading} className="w-full" size="lg">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Reading the leaves…
                </>
              ) : (
                'Diagnose this plant'
              )}
            </Button>
          )}
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
        aria-label="Choose a plant photo"
      />

      {error && (
        <div
          role="alert"
          className="glass rounded-2xl border-red-200 p-5 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {result && hConfig && (
        <div className="space-y-4 animate-fade-in">
          <div className={`glass rounded-2xl shadow-ambient border p-6 space-y-3 ${hConfig.color}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <hConfig.icon className="h-5 w-5" aria-hidden="true" />
                <span className="font-semibold">{hConfig.label}</span>
              </div>
              <div className="text-right">
                <p className="font-serif capitalize">{result.plant}</p>
                <p className="text-xs opacity-70">
                  {Math.round(result.confidence * 100)}% confidence
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed">{result.summary}</p>
          </div>

          <div className="glass rounded-2xl shadow-ambient p-6 space-y-3">
            <p className="font-serif text-forest flex items-center gap-2">
              <Leaf className="h-4 w-4 text-wasabi" aria-hidden="true" />
              Advice from the Green Thumb
            </p>
            <p className="text-sm text-ink/75 leading-relaxed">{result.advice}</p>
            {result.flags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {result.flags.map((flag) => (
                  <span
                    key={flag}
                    className="text-xs bg-zen-50 text-zen-800 rounded-full px-3 py-1"
                  >
                    {flag}
                  </span>
                ))}
              </div>
            )}
            <p className="text-xs text-ink/45 pt-1">
              Powered by {result.model} · Always consult a local extension service for
              serious issues.
            </p>
          </div>

          <Button variant="outline" onClick={reset} className="w-full">
            Diagnose another plant
          </Button>
        </div>
      )}
    </div>
  );
}
