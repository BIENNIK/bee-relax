// Fotos und Töne in IndexedDB. Gespeichert als ArrayBuffer (sicherer auf älteren iPads als Blobs).
import { useEffect, useState } from 'react';

export interface Medium {
  id: string;
  mime: string;
  daten: ArrayBuffer;
}

const DB_NAME = 'bienchen';
const STORE = 'medien';
let dbPromise: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function anfrage<T>(modus: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const tx = d.transaction(STORE, modus);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export function speichereMedium(m: Medium): Promise<void> {
  urlCache.delete(m.id);
  return anfrage<unknown>('readwrite', (s) => s.put(m)).then(() => melden());
}

export function holeMedium(id: string): Promise<Medium | undefined> {
  return anfrage<Medium | undefined>('readonly', (s) => s.get(id));
}

export function loescheMedium(id: string): Promise<void> {
  const url = urlCache.get(id);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(id);
  return anfrage<unknown>('readwrite', (s) => s.delete(id)).then(() => melden());
}

export function alleMedien(): Promise<Medium[]> {
  return anfrage<Medium[]>('readonly', (s) => s.getAll());
}

export function alleMedienLoeschen(): Promise<void> {
  urlCache.forEach((u) => URL.revokeObjectURL(u));
  urlCache.clear();
  return anfrage<unknown>('readwrite', (s) => s.clear()).then(() => melden());
}

/** Datei (z. B. aus <input type=file>) als ArrayBuffer lesen. */
export function dateiLesen(datei: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as ArrayBuffer);
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(datei);
  });
}

// ---------- Objekt-URLs für <img> ----------

const urlCache = new Map<string, string>();
const hoerer = new Set<() => void>();
let version = 0;
function melden() {
  version++;
  hoerer.forEach((h) => h());
}

export function medienUrl(id: string): Promise<string | undefined> {
  const vorhanden = urlCache.get(id);
  if (vorhanden) return Promise.resolve(vorhanden);
  return holeMedium(id).then((m) => {
    if (!m) return undefined;
    const url = URL.createObjectURL(new Blob([m.daten], { type: m.mime }));
    urlCache.set(id, url);
    return url;
  });
}

/** React-Hook: liefert eine Bild-URL für eine Medien-ID (oder undefined). */
export function useMedienUrl(id: string | undefined): string | undefined {
  const [url, setUrl] = useState<string | undefined>(id ? urlCache.get(id) : undefined);
  const [v, setV] = useState(version);
  useEffect(() => {
    const h = () => setV(version);
    hoerer.add(h);
    return () => {
      hoerer.delete(h);
    };
  }, []);
  useEffect(() => {
    let aktiv = true;
    if (!id) {
      setUrl(undefined);
      return;
    }
    medienUrl(id)
      .then((u) => aktiv && setUrl(u))
      .catch(() => aktiv && setUrl(undefined));
    return () => {
      aktiv = false;
    };
  }, [id, v]);
  return url;
}

/** Beim Start: dauerhaften Speicher anfragen, damit iOS nichts aufräumt. */
export function dauerhaftAnfragen() {
  try {
    const nav = navigator as Navigator & { storage?: { persist?: () => Promise<boolean> } };
    if (nav.storage && nav.storage.persist) nav.storage.persist().catch(() => undefined);
  } catch {
    /* ältere Geräte kennen das nicht */
  }
}
