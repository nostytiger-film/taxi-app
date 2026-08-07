import { Order } from '../types/order';

/**
 * Комиссия за отмену в стиле Яндекс Такси
 */
export function getCancellationFee(order: Order): number {
  if (order.status === 'pending' || order.status === 'scheduled') {
    return 0;
  }

  if (order.status === 'accepted' || order.status === 'arriving') {
    return 99;
  }

  if (order.status === 'waiting') {
    return 199;
  }

  // после начала поездки
  if (order.status === 'in_progress') {
    return Math.round(order.basePrice * 0.7);
  }

  return 0;
}
