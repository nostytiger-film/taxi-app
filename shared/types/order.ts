export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'arriving'
  | 'waiting'
  | 'in_progress'
  | 'completed'
  | 'cancelled_by_client'
  | 'cancelled_by_driver'
  | 'scheduled'
  | 'skipped';

export type PaymentMethod = 'card' | 'cash';

export interface Location {
  address: string;
  lat: number;
  lng: number;
  comment?: string;
}

export interface OrderOptions {
  childSeat: boolean;
  petFriendly: boolean;
  quietRide: boolean;
  helpWithLuggage: boolean;
  wheelchair: boolean;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;

  from: Location;
  to: Location;
  stops: Location[];

  class: 'economy' | 'comfort' | 'business' | 'minivan';
  paymentMethod: PaymentMethod;
  options: OrderOptions;

  distanceKm: number;
  durationMin: number;
  basePrice: number;
  waitingPrice: number;
  optionsPrice: number;
  discount: number;
  totalPrice: number;
  cancellationFee: number;

  freeWaitingMinutes: number;
  waitingStartedAt?: number;
  paidWaitingPerMinute: number;

  isScheduled: boolean;
  scheduledAt?: number;

  promoCode?: string;

  status: OrderStatus;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverRating?: number;

  driverLocation?: {
    lat: number;
    lng: number;
    heading?: number;
    updatedAt: number;
  };

  clientRated?: boolean;
  driverRated?: boolean;

  createdAt: number;
  acceptedAt?: number;
  arrivedAt?: number;
  startedAt?: number;
  completedAt?: number;
  cancelledAt?: number;
  cancelReason?: string;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderRole: 'client' | 'driver';
  text: string;
  createdAt: number;
  read: boolean;
  location?: {
    lat: number;
    lng: number;
    heading?: number;
    updatedAt: number;
  };
}

export interface Rating {
  id?: string;
  orderId: string;
  fromUserId: string;
  toUserId: string;
  role: 'client_to_driver' | 'driver_to_client';
  score: 1 | 2 | 3 | 4 | 5;
  comment?: string | null;
  tags?: string[];
  images?: string[];
  createdAt: number;
}
