// iPad-Besonderheiten: Bildschirm wach halten, kein Zoomen, kein Markieren, kein Gummiband-Scrollen.

type WakeLockSentinel = { release: () => Promise<void> };
let sperre: WakeLockSentinel | null = null;
let video: HTMLVideoElement | null = null;

function wakeLockAnfragen() {
  const nav = navigator as Navigator & {
    wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinel> };
  };
  if (!nav.wakeLock) return false;
  nav.wakeLock
    .request('screen')
    .then((s) => {
      sperre = s;
    })
    .catch(() => videoStarten());
  return true;
}

/** Ersatz für ältere iPads: ein winziges, stummes Video in Endlosschleife hält den Bildschirm wach. */
function videoStarten() {
  if (!video) {
    video = document.createElement('video');
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    video.muted = true;
    video.loop = true;
    video.src = import.meta.env.BASE_URL + 'wach.mp4';
    video.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0.01;pointer-events:none;';
    document.body.appendChild(video);
  }
  const p = video.play();
  if (p && p.catch) p.catch(() => undefined);
}

/** Wird beim ersten Tipp (und nach jedem Zurückkehren in die App) aufgerufen. */
export function wachHalten() {
  if (sperre) return;
  if (!wakeLockAnfragen()) videoStarten();
}

export function geraetEinrichten() {
  // Wake Lock geht beim Verlassen der App verloren und muss neu angefragt werden.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      sperre = null;
      wachHalten();
    }
  });

  // Kein Pinch-Zoom (Safari ignoriert user-scalable=no)
  const stopp = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', stopp);
  document.addEventListener('gesturechange', stopp);

  // Kein Gummiband-Scrollen: Wischen nur in Bereichen mit Klasse "scrollbar" erlaubt.
  document.addEventListener(
    'touchmove',
    (e) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest && t.closest('.scrollbar, input[type=range], .dnd-griff')) return;
      if (e.touches.length > 1 || !(t && t.closest && t.closest('.scrollbar'))) e.preventDefault();
    },
    { passive: false },
  );

  // Kein Kontextmenü / Markieren durch langes Drücken
  document.addEventListener('contextmenu', stopp);
  document.addEventListener('selectstart', (e) => {
    const t = e.target as HTMLElement | null;
    if (!(t && t.closest && t.closest('input, textarea'))) e.preventDefault();
  });
}
