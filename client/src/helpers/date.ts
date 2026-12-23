const pad = (value: number) => String(value).padStart(2, '0');

const getToday = () => {
  const now = new Date();

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('uk-UA');

export const formatDueDate = (value: string) =>
  new Date(value).toLocaleDateString('uk-UA', { timeZone: 'UTC' });

export const toDateInput = (value: string | null) => value?.slice(0, 10) ?? '';

export const isOverdue = (dueDate: string) => toDateInput(dueDate) < getToday();
