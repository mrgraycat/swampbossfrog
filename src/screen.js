// The panel fills the visible viewport, in portrait or landscape, after a
// rotation, a fold, or the browser chrome changing size. Phaser measures
// #stage, and only remeasures on its own every half second, so a change that
// does not fire window resize is applied here as soon as the visible viewport
// moves. Turning the phone releases a finger that was down. It does not pause
// the game: landscape is a way to play, not a cover.

import { intent } from './intent.js';

export function installScreenFit(game) {
  const query = window.matchMedia('(orientation: landscape)');
  let landscape = query.matches;

  // A finger that was down when the phone turned is no longer on a control.
  const release = () => {
    intent.move.x = 0;
    intent.move.y = 0;
    intent.fire = false;
    intent.charge = false;
    intent.hop = false;
    intent.hopCharge = false;
    intent.dive = false;
    if (!game.isBooted) return;
    if (game.scene.isActive('Hud')) game.scene.getScene('Hud').releasePointers();
    // A finger winding a lash on the swamp is not a HUD pointer. Turning the
    // phone takes it away, and the lash must not go out afterwards.
    if (game.scene.isActive('Swamp')) {
      const swamp = game.scene.getScene('Swamp');
      swamp.aimId = null;
      swamp.aimHeld = false;
    }
  };

  const turned = () => {
    const now = query.matches;
    if (now === landscape) return;
    landscape = now;
    release();
  };

  // Keep the page box equal to the visible viewport. A percentage height can
  // stay at the previous size while the URL bar or a fold changes only the
  // visual viewport, and the canvas would then fill that stale box.
  const refit = () => {
    const vv = window.visualViewport;
    const width = Math.round(vv ? vv.width : window.innerWidth);
    const height = Math.round(vv ? vv.height : window.innerHeight);
    // A rotation can report an empty viewport for a moment. Applying that
    // would collapse the panel, so the last real size is kept until it settles.
    if (width < 50 || height < 50) return;
    const root = document.documentElement;
    const nextW = `${width}px`;
    const nextH = `${height}px`;
    if (root.style.width !== nextW) root.style.width = nextW;
    if (root.style.height !== nextH) root.style.height = nextH;
    if (!game.isBooted || !game.scale || !game.canvas) return;
    // Measure the parent first. Refreshing without that applies the size from
    // the previous measure and then records the new one without using it.
    if (game.scale.getParentBounds()) game.scale.refresh();
  };

  const soon = () => {
    turned();
    refit();
  };

  soon();
  query.addEventListener('change', soon);
  window.addEventListener('resize', soon);
  window.addEventListener('orientationchange', () => {
    soon();
    window.setTimeout(soon, 200);
  });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
  if (!game.isBooted) game.events.once('ready', refit);
}
