/**
 * SHU.HA.RI ARCHITECTURE STUDIO
 * Timezone-aware local Day/Night automatic theme engine (zero FOUC)
 * Day: 06:00 - 17:59 local time -> 'light'
 * Night: 18:00 - 05:59 local time -> 'dark'
 */
(function () {
  var OVERRIDE_KEY = 'shuhari-theme-override';

  function getLocalPeriodState(date) {
    var hour = (date || new Date()).getHours();
    var isDay = hour >= 6 && hour < 18;
    return {
      period: isDay ? 'day' : 'night',
      autoTheme: isDay ? 'light' : 'dark'
    };
  }

  function resolveTheme(date) {
    var state = getLocalPeriodState(date);
    try {
      localStorage.removeItem('shuhari-theme');
      var raw = localStorage.getItem(OVERRIDE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.period === state.period && (parsed.theme === 'light' || parsed.theme === 'dark')) {
          return parsed.theme;
        }
        localStorage.removeItem(OVERRIDE_KEY);
      }
    } catch (e) {}
    return state.autoTheme;
  }

  function applyTheme(date) {
    var theme = resolveTheme(date);
    document.documentElement.setAttribute('data-theme', theme);
    return theme;
  }

  function toggleTheme(date) {
    var state = getLocalPeriodState(date);
    var current = document.documentElement.getAttribute('data-theme') || state.autoTheme;
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      if (next === state.autoTheme) {
        localStorage.removeItem(OVERRIDE_KEY);
      } else {
        localStorage.setItem(OVERRIDE_KEY, JSON.stringify({ theme: next, period: state.period }));
      }
    } catch (e) {}
    return next;
  }

  window.shuhariTheme = {
    getLocalPeriodState: getLocalPeriodState,
    resolveTheme: resolveTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme
  };

  applyTheme();
})();
