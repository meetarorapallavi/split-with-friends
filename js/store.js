// Saving and loading. Version 1 keeps everything in this browser (localStorage).
// The later "go online" step only needs to replace this file.
(function (root) {
  'use strict';
  var KEY = 'splitWithFriends.v1';

  function empty() { return { trips: {}, order: [] }; }

  function load() {
    try {
      var raw = root.localStorage.getItem(KEY);
      if (!raw) return empty();
      var d = JSON.parse(raw);
      if (!d || typeof d.trips !== 'object' || !Array.isArray(d.order)) return empty();
      return d;
    } catch (e) {
      return empty();
    }
  }

  // Returns true if saved, false if the browser refused (e.g. private mode, full).
  function save(data) {
    try {
      root.localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Short random id. Only for telling things apart, not a secret.
  function newId() {
    return Math.random().toString(36).slice(2, 10);
  }

  root.Store = { load: load, save: save, newId: newId };
})(window);
