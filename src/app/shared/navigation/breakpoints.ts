const TABLET = 768;
const DESKTOP = 1024;
const NAV = 1100;

export const BELOW_TABLET_QUERY = `(width < ${TABLET}px)`;
export const DESKTOP_QUERY = `(width >= ${DESKTOP}px)`;
export const BELOW_NAV_QUERY = `(width < ${NAV}px)`;
