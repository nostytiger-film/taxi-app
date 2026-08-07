export const CLIENT_TEMPLATES = [
  'Я выхожу',
  'Жду у подъезда',
  'Подъезжайте к шлагбауму',
  'Буду через 2 минуты',
  'Где вы?',
  'Я в чёрной куртке',
  'Можно чуть подождать?',
  'Спасибо!',
];

export const DRIVER_TEMPLATES = [
  { text: 'Подъезжаю', status: 'arriving', shareLocation: true },
  { text: 'Я на месте', status: 'waiting', shareLocation: true },
  { text: 'Жду вас', status: 'waiting', shareLocation: true },
  { text: 'Поехали', status: 'in_progress', shareLocation: true },
  { text: 'Завершить поездку', status: 'completed', shareLocation: true },
  { text: 'Выходите, пожалуйста', status: null, shareLocation: false },
  { text: 'Стоим у подъезда', status: null, shareLocation: false },
  { text: 'Сложно припарковаться, выходите', status: null, shareLocation: false },
  { text: 'Где вы точно?', status: null, shareLocation: false },
];
