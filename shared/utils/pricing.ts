export function calculatePrice(
  distanceKm: number,
  durationMin: number,
  carClass: 'economy' | 'comfort' | 'business' | 'minivan'
): number {
  const tariffs: Record<string, { landing: number; km: number; min: number }> = {
    economy: { landing: 99, km: 12, min: 3 },
    comfort: { landing: 149, km: 18, min: 4 },
    business: { landing: 299, km: 28, min: 6 },
    minivan: { landing: 249, km: 22, min: 5 },
  };

  const t = tariffs[carClass] || tariffs.economy;
  return Math.round(t.landing + distanceKm * t.km + durationMin * t.min);
}

export function calculateFinalPrice({
  basePrice,
  waitingPrice = 0,
  optionsPrice = 0,
  discount = 0,
}: {
  basePrice: number;
  waitingPrice?: number;
  optionsPrice?: number;
  discount?: number;
}): number {
  const total = basePrice + waitingPrice + optionsPrice - discount;
  return Math.max(0, Math.round(total));
}

export function getOptionsPrice(options: {
  childSeat?: boolean;
  petFriendly?: boolean;
  quietRide?: boolean;
  helpWithLuggage?: boolean;
  wheelchair?: boolean;
}): number {
  let price = 0;
  if (options.childSeat) price += 150;
  if (options.petFriendly) price += 100;
  if (options.quietRide) price += 0;
  if (options.helpWithLuggage) price += 50;
  if (options.wheelchair) price += 0;
  return price;
}
