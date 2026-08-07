/**
 * Логика отправки сообщения + смена статуса + геолокация
 * Используется и в клиентском, и в водительском приложении
 *
 * В реальном проекте замените firebase-импорты на ваши.
 */

export interface SendMessageParams {
  orderId: string;
  text: string;
  newStatus?: string | null;
  shareLocation?: boolean;
  isDriver: boolean;
  currentUserId: string;
  // firebase instances передаются снаружи
  db: any;
  // функции firebase
  addDoc: any;
  collection: any;
  doc: any;
  updateDoc: any;
  getDoc: any;
  // геолокация
  getCurrentLocation?: () => Promise<{
    lat: number;
    lng: number;
    heading?: number;
  } | null>;
  // утилиты
  calculateWaitingFee: (startedAt: number, freeMin?: number, pricePerMin?: number) => number;
  calculateFinalPrice: (params: any) => number;
}

export async function sendMessageWithLogic(params: SendMessageParams) {
  const {
    orderId,
    text,
    newStatus,
    shareLocation = false,
    isDriver,
    currentUserId,
    db,
    addDoc,
    collection,
    doc,
    updateDoc,
    getDoc,
    getCurrentLocation,
    calculateWaitingFee,
    calculateFinalPrice,
  } = params;

  if (!text.trim()) return;

  // 1. Геолокация
  let currentLocation = null;
  if (shareLocation && isDriver && getCurrentLocation) {
    currentLocation = await getCurrentLocation();
    if (currentLocation) {
      currentLocation = {
        ...currentLocation,
        updatedAt: Date.now(),
      };
    }
  }

  // 2. Сообщение в чат
  await addDoc(collection(db, `orders/${orderId}/messages`), {
    senderId: currentUserId,
    senderRole: isDriver ? 'driver' : 'client',
    text: text.trim(),
    createdAt: Date.now(),
    read: false,
    location: currentLocation,
  });

  // 3. Смена статуса
  if (newStatus && isDriver) {
    const orderRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderRef);
    const order = orderSnap.data();
    if (!order) return;

    const updateData: any = {
      status: newStatus,
    };

    if (currentLocation) {
      updateData.driverLocation = currentLocation;
    }

    if (newStatus === 'waiting') {
      updateData.arrivedAt = Date.now();
      updateData.waitingStartedAt = Date.now();
    }

    if (newStatus === 'in_progress') {
      updateData.startedAt = Date.now();
      if (order.waitingStartedAt) {
        updateData.waitingPrice = calculateWaitingFee(
          order.waitingStartedAt,
          order.freeWaitingMinutes ?? 5,
          order.paidWaitingPerMinute ?? 5
        );
      }
    }

    if (newStatus === 'completed') {
      updateData.completedAt = Date.now();
      updateData.totalPrice = calculateFinalPrice({
        basePrice: order.basePrice,
        waitingPrice: order.waitingPrice || updateData.waitingPrice || 0,
        optionsPrice: order.optionsPrice || 0,
        discount: order.discount || 0,
      });
    }

    await updateDoc(orderRef, updateData);
  }
}
