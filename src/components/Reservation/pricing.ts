import { ConsultationType } from '@/api/models/booking'
import { formatPriceCompact } from '@/components/Booking/format'

import { PRIX_INDICATIF } from './data'

/** The one tariff, in both currencies, ready to print. */
export type PriceLabels = {
  /** The international price ("29 €"). */
  eur: string
  /** The dinar price ("3 500 DZD"), or null when the offering is not sold in dinars. */
  dzd: string | null
}

/**
 * Both prices of the offering, as the booking API states them.
 *
 * Shown side by side wherever the visitor has not yet said where they pay from;
 * once they have, the total follows the gateway (SATIM in dinars, Mollie in
 * euros) and the other figure is kept as the equivalent. Nothing is converted
 * here: the dinar price is a decided tariff held on the consultation type.
 */
export const priceLabelsOf = (
  offering: ConsultationType | null,
): PriceLabels => {
  if (!offering) return { eur: `${PRIX_INDICATIF} €`, dzd: null }

  return {
    eur: formatPriceCompact(offering.priceAmount, offering.currency),
    dzd:
      offering.priceAmountDzd != null
        ? formatPriceCompact(offering.priceAmountDzd, 'DZD')
        : null,
  }
}

/** "29 € / 3 500 DZD", or just "29 €" when there is no dinar price. */
export const bothPrices = (labels: PriceLabels): string =>
  labels.dzd ? `${labels.eur} / ${labels.dzd}` : labels.eur
