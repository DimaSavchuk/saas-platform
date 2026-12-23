import type { ApiError } from '@/types/api';

const DEFAULT_MESSAGE = 'Щось пішло не так. Спробуйте ще раз';

const STATUS_MESSAGES: Record<string, string> = {
  400: 'Перевірте правильність заповнення полів',
  429: 'Забагато спроб. Спробуйте через 15 хвилин',
  FETCH_ERROR: "Немає зв'язку із сервером",
};

export const getErrorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error
    ? (error.status as number | string)
    : null;

export const getApiError = (error: unknown) =>
  typeof error === 'object' && error !== null && 'data' in error
    ? (error.data as Partial<ApiError> | null | undefined)
    : null;

export const getErrorMessage = (
  error: unknown,
  messages: Record<string, string> = {}
) => {
  const status = getErrorStatus(error);

  if (status === null) {
    return DEFAULT_MESSAGE;
  }
  return messages[status] ?? STATUS_MESSAGES[status] ?? DEFAULT_MESSAGE;
};
