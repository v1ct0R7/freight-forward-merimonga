/**
 * Picks the config record valid on `onDate` (ISO yyyy-mm-dd string, passed in;
 * the engine never reads the clock). Records without validTo are open-ended.
 * When several match, the highest validFrom wins.
 */
export function selectValid(records, onDate, match = () => true) {
  const valid = records.filter(
    (r) => match(r) && r.validFrom <= onDate && (!r.validTo || onDate <= r.validTo),
  )
  if (valid.length === 0) return null
  return valid.reduce((best, r) => (r.validFrom > best.validFrom ? r : best))
}
