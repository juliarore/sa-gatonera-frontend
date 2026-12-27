const TABLET = 768;
const TABLET_LARGE = 900;
const DESKTOP = 1024;
const NAV = 1100;
const WIDE = 1280;
const ULTRAWIDE = 1440;

export const BELOW_TABLET_QUERY = `(width < ${TABLET}px)`;
export const TABLET_LARGE_QUERY = `(width >= ${TABLET_LARGE}px)`;
export const DESKTOP_QUERY = `(width >= ${DESKTOP}px)`;
export const BELOW_DESKTOP_QUERY = `(width < ${DESKTOP}px)`;
export const BELOW_WIDE_QUERY = `(width < ${WIDE}px)`;
export const ULTRAWIDE_QUERY = `(width >= ${ULTRAWIDE}px)`;
export const BELOW_NAV_QUERY = `(width < ${NAV}px)`;
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
