/**
 * Расчёт платы за ожидание
 * Первые freeMinutes минут — бесплатно
 */
export function calculateWaitingFee(
  waitingStartedAt: number,
  freeMinutes = 5,
  pricePerMinute = 5
): number {
  const elapsedMin = (Date.now() - waitingStartedAt) / 60000;
  const paidMinutes = Math.max(0, Math.floor(elapsedMin - freeMinutes));
  return paidMinutes * pricePerMinute;
}
