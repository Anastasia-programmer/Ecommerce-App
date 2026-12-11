/** 1200 → "1 200 DA" (written by hand: number locales differ between phones) */
export const formatPrice = (amount) => `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DA`
