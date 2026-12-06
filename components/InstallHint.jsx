'use client';
import { useState, useSyncExternalStore } from 'react';
import { useSession } from 'next-auth/react';
import { DISMISS_KEY, installPlatform } from '@utils/install';
import { promptInstall, useInstallPrompt } from './installPrompt';

// Read once on the client; the server renders nothing ('server').
const noSubscribe = () => () => {};
const readPlatform = () =>
  installPlatform({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    standalone: window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  });
const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false; // storage blocked: show the tip, it can still be closed for this visit
  }
};

// On the home page for the family: how to put Carlo App on the phone's home
// screen. Android offers it itself (installPrompt.js), so there the tip is
// one button; iPhones never offer it, so the tip says where
// to tap. Shows nothing once installed, dismissed, or where neither applies.
const InstallHint = () => {
  const { data: session } = useSession();
  const platform = useSyncExternalStore(noSubscribe, readPlatform, () => 'server');
  const storedDismissal = useSyncExternalStore(noSubscribe, readDismissed, () => true);
  const [dismissed, setDismissed] = useState(false);
  const promptEvent = useInstallPrompt();

  const user = session?.user;
  const canOffer = platform === 'ios' || (platform === 'android' && promptEvent);
  if (!user || user.carloWaiting || storedDismissal || dismissed || !canOffer) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // storage blocked: closed for this visit only
    }
  };

  const install = async () => {
    if (await promptInstall()) dismiss();
  };

  return (
    <aside aria-labelledby="install-hint-title" className="sticker mt-6 max-w-xl">
      <h2 id="install-hint-title" className="font-display text-xl font-semibold">
        Ten Carlo App en tu teléfono
      </h2>
      {platform === 'ios' ? (
        <p className="mt-2 text-ink-soft">
          En Safari, toca <strong className="text-ink">Compartir</strong> (el cuadro con una flecha hacia arriba, a
          veces dentro del menú ⋯) y elige <strong className="text-ink">Agregar a inicio</strong>.
          Se abrirá como cualquier app.
        </p>
      ) : (
        <p className="mt-2 text-ink-soft">Agrégala a tu pantalla de inicio y ábrela como cualquier app.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        {platform === 'android' && (
          <button type="button" className="btn btn-primary" onClick={install}>
            Agregar a la pantalla de inicio
          </button>
        )}
        <button type="button" className="btn btn-outline" onClick={dismiss}>
          {platform === 'ios' ? 'Entendido' : 'Ahora no'}
        </button>
      </div>
    </aside>
  );
};

export default InstallHint;
