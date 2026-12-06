'use client';
import { useSyncExternalStore } from 'react';

// Chrome and Android fire beforeinstallprompt once, early in the visit,
// whatever page the visitor opened. Provider imports this module, so the
// listener is in place on every page and the event waits here for the home
// page's tip (InstallHint) to offer it.
let promptEvent = null;
const listeners = new Set();
const set = (event) => {
  promptEvent = event;
  listeners.forEach((listener) => listener());
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // offered from the tip instead of the browser's own bar
    set(event);
  });
  window.addEventListener('appinstalled', () => set(null));
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// The waiting event, or null. Each event can prompt only once.
export const useInstallPrompt = () => useSyncExternalStore(subscribe, () => promptEvent, () => null);

// Shows the browser's install dialog; resolves true if the visitor accepted.
export const promptInstall = async () => {
  const event = promptEvent;
  if (!event) return false;
  set(null);
  event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === 'accepted';
};
