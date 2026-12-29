// ==UserScript==
// @name         Twitch AirPods Resume
// @namespace    https://greasyfork.org/users/1407138-basedbidoof
// @description  Fixes Twitch live streams not resuming after AirPods reinsertion, a stem press, or media keys by using Twitch's own play and pause buttons
// @author       BasedBidoof & Grokbot
// @license      MIT
// @match        https://www.twitch.tv/*
// @match        https://twitch.tv/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// @version      1.0.1
// @downloadURL https://update.greasyfork.org/scripts/613557/Twitch%20AirPods%20Resume.user.js
// @updateURL https://update.greasyfork.org/scripts/613557/Twitch%20AirPods%20Resume.meta.js
// ==/UserScript==

(() => {
  'use strict';
  if (window.top !== window || !navigator.mediaSession) return;

  const session = navigator.mediaSession;
  const original = MediaSession.prototype.setActionHandler;
  let activeVideo = null;
  let pausedVideo = null;

  function currentVideo() {
    for (const v of [pausedVideo, activeVideo]) {
      if (v && v.isConnected) return v;
    }
    for (const v of document.querySelectorAll('video')) {
      if (v.closest('[data-a-target="video-player"]')) return v;
    }
    return null;
  }

  function controls(video) {
    let scope = video && video.parentElement;
    // Twitch renders the video and its control bar in sibling elements.
    while (scope) {
      const button = scope.querySelector('[data-a-target="player-play-pause-button"]');
      const overlay = scope.querySelector('[data-a-target="player-overlay-play-button"]');
      if (button || overlay) return { button, overlay };
      scope = scope.parentElement;
    }
    return { button: null, overlay: null };
  }

  function click(el) {
    if (!el || el.disabled) return false;
    const target = el.matches('button') ? el : (el.querySelector('button') || el);
    target.click();
    return true;
  }

  const handlers = {
    pause() {
      const video = currentVideo();
      if (!video) return;
      const { button } = controls(video);
      pausedVideo = video;
      if (button && button.getAttribute('data-a-player-state') === 'playing' && click(button)) return;
      if (!video.paused) video.pause();
    },
    play() {
      const video = currentVideo();
      if (!video) return;
      const { button, overlay } = controls(video);
      pausedVideo = null;
      if (overlay && click(overlay)) return;
      if (button) {
        if (button.getAttribute('data-a-player-state') === 'paused') {
          if (click(button)) return;
        } else if (!video.paused) {
          return; // Already playing; don't toggle it back to paused.
        }
      }
      video.play().catch(err => console.warn('[Twitch AirPods Resume]', err));
    }
  };

  function register() {
    original.call(session, 'play', handlers.play);
    original.call(session, 'pause', handlers.pause);
  }

  // Keep Twitch from replacing these two handlers later.
  MediaSession.prototype.setActionHandler = function (action, handler, ...rest) {
    if (this === session && (action === 'play' || action === 'pause')) {
      return original.call(this, action, handlers[action]);
    }
    return original.call(this, action, handler, ...rest);
  };
  register();

  for (const type of ['play', 'playing', 'pause']) {
    document.addEventListener(type, event => {
      const v = event.target;
      if (!(v instanceof HTMLVideoElement)) return;
      if (!v.closest('[data-a-target="video-player"]')) return;
      if (v !== activeVideo && v.muted && activeVideo && activeVideo.isConnected && !activeVideo.paused) return;
      if (type === 'play' || type === 'playing') pausedVideo = null;
      activeVideo = v;
      register();
    }, true);
  }
})();
