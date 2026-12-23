export interface Option {
  value: string;
  label: string;
}

export const getOptions = <T extends string>(
  values: readonly T[],
  labels: Record<T, string>
): Option[] => values.map(value => ({ value, label: labels[value] }));

export const pickValue = <T extends string>(
  value: string | null,
  values: readonly T[]
) => values.find(item => item === value);
