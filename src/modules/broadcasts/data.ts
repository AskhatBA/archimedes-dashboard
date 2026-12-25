import { isAxiosError } from 'axios';

const SUBMIT_ERRORS: Record<string, string> = {
  PUSH_NOT_CONFIGURED: 'На сервере не заданы ключи Firebase, поэтому отправить рассылку нельзя.',
  BROADCAST_NO_DEVICES: 'Нет ни одного устройства с включёнными уведомлениями.',
  INVALID_BROADCAST_TITLE: 'Проверьте заголовок.',
  INVALID_BROADCAST_MESSAGE: 'Проверьте текст уведомления.',
  FORBIDDEN: 'У этой учётной записи нет доступа к рассылкам.',
};

export const resolveBroadcastErrorMessage = (error: unknown): string => {
  if (isAxiosError(error) && !error.response) {
    return 'Сервер не ответил. Проверьте историю ниже: если рассылки там нет, отправьте ещё раз.';
  }
  const code = isAxiosError(error) && error.response?.data?.message;
  return SUBMIT_ERRORS[code] ?? 'Не удалось отправить рассылку. Попробуйте ещё раз.';
};

const CREDENTIAL_ERRORS = ['app/invalid-credential', 'messaging/authentication-error'];

/** Why the worker stopped half-way, from the FCM error code it recorded. */
export const describeFailure = (error: string | null): string => {
  if (error && CREDENTIAL_ERRORS.includes(error)) return 'Firebase отклонил ключ сервера.';
  if (error?.startsWith('app/') || error?.startsWith('messaging/')) return 'Firebase недоступен.';
  return 'Ошибка на сервере.';
};
