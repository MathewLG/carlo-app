// How this browser adds Carlo App to the home screen (components/InstallHint.jsx).
//   installed  already opened from the home screen: nothing to suggest
//   ios        iPhone or iPad: only by hand, from Safari's Share menu
//   android    Android: the browser offers it itself (beforeinstallprompt)
//   other      a computer, or a phone we can't tell: no tip
// iPadOS presents itself as a Mac, so a Mac with a touch screen counts as iOS.
export const installPlatform = ({ userAgent = '', platform = '', maxTouchPoints = 0, standalone = false } = {}) => {
  if (standalone) return 'installed';
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios';
  if (platform === 'MacIntel' && maxTouchPoints > 1) return 'ios';
  if (/Android/.test(userAgent)) return 'android';
  return 'other';
};

// The tip stays away for good once dismissed on this device.
export const DISMISS_KEY = 'carlo-app:install-hint-dismissed';
