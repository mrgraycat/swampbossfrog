// What the player asks for. The controls (keyboard and touch) write it, and the
// swamp reads it, so gameplay never looks at a device.

// `charge` is held down to wind the lash back; `fire` is the one-shot let-go.
// `hopCharge` is held down to wind a hop; `hop` is the one-shot let-go.
export const intent = {
  move: { x: 0, y: 0 },
  fire: false,
  charge: false,
  hop: false,
  hopCharge: false,
  dive: false
};

// This Home Screen build always shows the on-screen controls, including when
// the same URL is opened on a desktop.
export function isTouch() {
  return true;
}

// Height kept clear at the bottom of the panel for the on-screen controls.
export const CONTROL_BAND = 190;

// The size of the controls and of the readings the panel asks for: a tablet is
// wide enough for a pad and buttons a thumb can find at arm's length, and a
// phone's are exactly the size they have always been. A phone turned sideways
// is still that phone: the shorter side decides, so the controls do not grow
// to a tablet's just because the screen is wide. Upright, the width decides,
// as it always has. Never smaller than 1, so nothing is shrunk, and never more
// than 1.6, so nothing is grown past a tablet.
export function uiScale(width, height) {
  const basis = typeof height === 'number' && height > 0 && height < width ? height : width;
  return basis >= 600 ? Math.min(1.6, basis / 450) : 1;
}

// The band the touch controls sit in, at that size: the panel decides it, so
// the controls and the screen the swamp is seen on always agree. On a short
// screen the band gives way so a playfield remains. A portrait phone is tall
// enough that the full band still fits, and an iPhone upright is unchanged.
export function bandHeight(width, height) {
  const ui = uiScale(width, height);
  let band = Math.round(CONTROL_BAND * ui);
  if (typeof height === 'number' && height > 0) {
    const cap = Math.round(height * 0.42);
    if (band > cap) band = Math.max(120, cap);
  }
  return band;
}

// The pause button sits in the top-right corner, shared by the HUD and the swamp.
export function onPauseButton(x, y, width, height) {
  const ui = uiScale(width, height);
  return Math.hypot(x - (width - 36 * ui), y - 36 * ui) < 28 * ui;
}
