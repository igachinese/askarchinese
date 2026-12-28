/* Arena 40 NEON — Single-Channel Audio Engine
 * Local MP3 files only. Never overlaps speech tracks. Never disguises browser TTS as recorded audio. */
(function () {
  'use strict';

  var speechAudio = new Audio();
  var sfxAudio = new Audio();
  var slowMode = false;
  var currentClip = null;
  var activeButton = null;
  var listeners = [];

  speechAudio.preload = 'auto';
  sfxAudio.preload = 'auto';

  function notify(state) {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state); } catch (e) {}
    }
  }

  function clearActiveButton() {
    if (activeButton) {
      activeButton.classList.remove('is-playing');
      activeButton = null;
    }
  }

  speechAudio.addEventListener('ended', function () {
    clearActiveButton();
    notify({ playing: false, paused: false, clip: currentClip });
  });

  speechAudio.addEventListener('error', function () {
    clearActiveButton();
    notify({ playing: false, paused: false, error: true, clip: currentClip });
  });

  function stopSpeech() {
    speechAudio.pause();
    try { speechAudio.currentTime = 0; } catch (e) {}
    clearActiveButton();
    notify({ playing: false, paused: false, clip: currentClip });
  }

  function playSpeech(name, triggerEl) {
    if (!name) return;
    speechAudio.pause();
    clearActiveButton();
    currentClip = name;
    speechAudio.src = 'audio/' + name + '.mp3';
    speechAudio.playbackRate = slowMode ? 0.76 : 1;
    speechAudio.volume = 0.96;
    if (triggerEl) {
      activeButton = triggerEl;
      activeButton.classList.add('is-playing');
    }
    notify({ playing: true, paused: false, clip: name });
    var p = speechAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        clearActiveButton();
        notify({ playing: false, paused: false, error: true, clip: name });
      });
    }
  }

  function togglePauseSpeech() {
    if (!currentClip || !speechAudio.src) return false;
    if (speechAudio.paused && speechAudio.currentTime > 0 && !speechAudio.ended) {
      speechAudio.playbackRate = slowMode ? 0.76 : 1;
      speechAudio.play().catch(function () {});
      notify({ playing: true, paused: false, clip: currentClip });
      return true;
    }
    if (!speechAudio.paused) {
      speechAudio.pause();
      notify({ playing: false, paused: true, clip: currentClip });
      return true;
    }
    playSpeech(currentClip, activeButton);
    return true;
  }

  function replayLast() {
    if (currentClip) playSpeech(currentClip, activeButton);
  }

  function playSfx(name) {
    if (!name) return;
    sfxAudio.pause();
    sfxAudio.src = 'audio/' + name + '.mp3';
    sfxAudio.volume = 0.34;
    var p = sfxAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {});
    }
  }

  function setSlow(flag) {
    slowMode = !!flag;
    speechAudio.playbackRate = slowMode ? 0.76 : 1;
    notify({ playing: !speechAudio.paused && !!currentClip, paused: speechAudio.paused && speechAudio.currentTime > 0, slow: slowMode, clip: currentClip });
  }

  function isSlow() { return slowMode; }

  function onState(fn) { listeners.push(fn); }

  window.ArenaAudio = {
    playSpeech: playSpeech,
    stopSpeech: stopSpeech,
    togglePauseSpeech: togglePauseSpeech,
    replayLast: replayLast,
    playSfx: playSfx,
    setSlow: setSlow,
    isSlow: isSlow,
    onState: onState
  };
})();
