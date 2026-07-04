'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { BookOpen, Plus, Camera, X, Leaf } from 'lucide-react';

interface JournalEntry {
  id: string;
  note: string | null;
  photo_url: string | null;
  created_at: string;
  plants?: { name: string; type: string } | null;
}

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/journal')
      .then((r) => r.json())
      .then((d) => {
        setEntries(d.entries ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhoto(f);
    setPhotoPreview(URL.createObjectURL(f));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setSaving(true);
    try {
      let photo_url: string | null = null;
      if (photo) {
        // For now store as data URL; swap for Supabase Storage in Day 3
        photo_url = photoPreview;
      }
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note, photo_url }),
      });
      const data = await res.json();
      if (data.entry) setEntries([data.entry, ...entries]);
      setNote('');
      setPhoto(null);
      setPhotoPreview(null);
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  const fmt = (ts: string) =>
    new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="max-w-2xl mx-auto w-full px-4 py-10 md:py-14 space-y-6">
      <div className="flex items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-forest-deep">
            Growth Journal
          </h1>
          <p className="text-ink/55 mt-2">
            Notes, photos, and observations from the garden
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          size="sm"
          variant={showForm ? 'outline' : 'default'}
          aria-expanded={showForm}
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" /> Close
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" /> New entry
            </>
          )}
        </Button>
      </div>

      {/* New entry form */}
      {showForm && (
        <div className="glass rounded-2xl shadow-ambient p-6 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label htmlFor="journal-note" className="sr-only">
              Journal entry
            </label>
            <textarea
              id="journal-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="What did you notice, harvest, or do in the garden today?…"
              className="w-full rounded-2xl glass px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-zen-500 focus:border-zen-300 resize-none placeholder:text-ink/35"
            />

            {photoPreview && (
              <div className="relative w-full h-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-full object-cover rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    setPhotoPreview(null);
                  }}
                  aria-label="Remove photo"
                  className="absolute top-2.5 right-2.5 bg-forest-deep/60 text-white rounded-full p-1.5 hover:bg-forest-deep/80 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="h-4 w-4" aria-hidden="true" /> Add photo
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhoto}
                className="hidden"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!note.trim() || saving}
                className="ml-auto"
              >
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Timeline */}
      {loading ? (
        <div
          role="status"
          aria-label="Loading journal"
          className="space-y-4"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass rounded-2xl shadow-ambient p-6 animate-pulse space-y-3">
              <div className="h-4 w-3/4 bg-zen-100 rounded-full" />
              <div className="h-3 w-24 bg-zen-100 rounded-full" />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div role="status" className="text-center py-20 text-ink/45 space-y-3">
          <BookOpen className="h-10 w-10 mx-auto text-zen-300" aria-hidden="true" />
          <p className="font-serif text-lg">
            Your journal is empty — start with today&apos;s first observation.
          </p>
        </div>
      ) : (
        <ol className="relative space-y-6 pl-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-transparent before:via-garden-200 before:to-transparent">
          {entries.map((entry) => (
            <li key={entry.id} className="relative animate-fade-in">
              <span
                className="absolute -left-6 top-6 flex h-4 w-4 items-center justify-center rounded-full bg-zen-100 ring-4 ring-parchment"
                aria-hidden="true"
              >
                <Leaf className="h-2.5 w-2.5 text-zen-600" />
              </span>
              <article className="glass rounded-2xl shadow-ambient p-6 space-y-3">
                {entry.photo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.photo_url}
                    alt="Journal photo"
                    loading="lazy"
                    className="w-full max-h-64 object-cover rounded-xl"
                  />
                )}
                {entry.note && (
                  <p className="text-ink/80 text-sm leading-relaxed">{entry.note}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-ink/45">
                  <span>{fmt(entry.created_at)}</span>
                  {entry.plants && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{entry.plants.name}</span>
                    </>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
