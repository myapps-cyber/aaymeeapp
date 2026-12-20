// Brand look from the AAYME logo: near-black header and hero, brand red for primary actions and the call-to-action,
// yellow add-to-cart, green reserved for savings and success, light-grey canvas with white cards.
// The old key names (blue/cyan/violet/magenta) are kept so every screen picks the new palette up without edits.
export const colors = {
  bg: '#F4F6FA',
  surface: '#FFFFFF',
  surface2: '#F2F4F8',
  border: '#E3E7ED',
  text: '#1A1D23',
  muted: '#5F6673',     // 5.9:1 on white: readable for small print
  navy: '#0A0D17',      // header / hero: logo near-black
  primary: '#E3120F',   // brand red: links, selected states, stepper
  cta: '#E3120F',       // place order, buy now, sign in
  green: '#388E3C',     // discounts and savings only
  gold: '#FFC200',      // add to cart / view cart
  blue: '#E3120F',
  cyan: '#E3120F',
  violet: '#E3120F',
  magenta: '#E3120F',
  ok: '#388E3C',
  warn: '#C77700',
  danger: '#D93A55',
};
export const gradient = [colors.cta, colors.cta] as const;
// rounder corners: inputs and buttons 12, cards 16, banners 16
export const radius = { sm: 8, md: 12, lg: 16 };
/** Soft, low shadow for raised surfaces (iOS) with a matching Android elevation. */
export const shadow = { shadowColor: '#0A0D17', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 } as const;
export const space = (n: number) => n * 4;
