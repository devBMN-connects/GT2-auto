/** A listing without a price is quoted by the team rather than shown as zero. */
export const money = (n) =>
  Number(n) > 0
    ? `AED ${Number(n).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "Price on request";
