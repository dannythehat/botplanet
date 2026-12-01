import { UNAVAILABLE_ALTERNATIVES } from "../content/commerce/unavailable-alternatives";
import { REDIRECT_KEYS } from "../content/commerce/destinations";

/** The similar robot to offer when a product is not on Amazon, or null. */
export function alternativeFor(productId: string | undefined | null) {
  const alt = productId ? UNAVAILABLE_ALTERNATIVES[productId] : undefined;
  const key = alt ? REDIRECT_KEYS[alt.productId] : undefined;
  return alt && key ? { name: alt.name, redirectKey: key } : null;
}
