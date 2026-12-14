const TABLET = 768;
const TABLET_LARGE = 900;
const DESKTOP = 1024;
const NAV = 1100;

export const BELOW_TABLET_QUERY = `(width < ${TABLET}px)`;
export const TABLET_LARGE_QUERY = `(width >= ${TABLET_LARGE}px)`;
export const DESKTOP_QUERY = `(width >= ${DESKTOP}px)`;
export const BELOW_NAV_QUERY = `(width < ${NAV}px)`;
