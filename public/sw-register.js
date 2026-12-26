if ('serviceWorker' in navigator) {
  window.addEventListener("load", () => {
    const isNative =
      (window.gxIsNativeApp && window.gxIsNativeApp()) ||
      (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) ||
      window.location.protocol === 'capacitor:';
    if (!isNative) {
      navigator.serviceWorker.register('/sw.js');
    }
  });
}
