(function () {
  var RENDER_API_ORIGIN = 'https://galaxy-x-8unm.onrender.com';
  function isCapacitorNative() {
    if (window.location.protocol === 'capacitor:') return true;
    var cap = window.Capacitor;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  }
  window.gxApiUrl = function (path) {
    return isCapacitorNative() ? RENDER_API_ORIGIN + path : path;
  };
  window.gxIsNativeApp = isCapacitorNative;
})();
