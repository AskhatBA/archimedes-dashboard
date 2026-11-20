export const screenLabels: Record<string, string> = {
  home: "Главная",
  "sign-in": "Вход",
  "tab-navigation": "Навигация",
  "appointments-main": "Приёмы",
  "appointment-details": "Детали приёма",
  "appointment-history": "История приёмов",
  "news-details": "Новость",
  programs: "Программы",
  "program-details": "Детали программы",
  notifications: "Уведомления",
  profile: "Профиль",
  "create-appointment": "Запись на приём",
  "medbot-chat": "Медбот",
  "otp-verification": "Подтверждение входа",
  "create-user": "Создание профиля",
  register: "Регистрация",
  "register-profile": "Профиль при регистрации",
  "set-pin": "Настройка PIN",
  "biometric-setup": "Биометрия",
  "session-history": "История входов",
  compensation: "Возмещение",
  "compensation-request": "Заявка на возмещение",
  "compensation-otp-verification": "Подтверждение возмещения",
  "compensations-history": "История возмещений",
  "medical-network": "Медицинская сеть",
  "electronic-referrals": "Направления",
  "qr-scanner": "Сканер QR",
  "qr-referrals": "QR-направления",
  "program-support": "Поддержка программы",
  "document-viewer": "Просмотр документа",
  "price-list": "Прайс-лист",
  payment: "Оплата",
  "paid-programs": "Платные программы",
  checkups: "Чек-апы",
  "paid-programs-history": "История покупок",
  "med-account-topup": "Пополнение медсчёта",
  "med-account-history": "История медсчёта",
};
export const eventLabels: Record<string, string> = {
  session_started: "Начало сессии",
  screen_view: "Просмотр экрана",
  screen_engagement: "Активное время",
  appointment_created: "Запись создана в приложении",
  compensation_request_created: "Заявка на возмещение отправлена",
  handled_error: "Обработанная ошибка",
};
export const formatDuration = (ms: number) => {
  const seconds = Math.round(ms / 1000);
  if (seconds >= 3600)
    return `${Math.floor(seconds / 3600)} ч ${Math.floor((seconds % 3600) / 60)} мин`;
  return seconds < 60
    ? `${seconds} с`
    : `${Math.floor(seconds / 60)} мин ${seconds % 60} с`;
};
