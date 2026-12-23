import { useEffect, useEffectEvent, useState } from 'react';
import { Input } from '@chakra-ui/react';

interface Props {
  label: string;
  defaultValue: string;
  onSearch: (value: string) => void;
}

const DEBOUNCE_MS = 400;

const SearchInput = ({ label, defaultValue, onSearch }: Props) => {
  const [value, setValue] = useState(defaultValue);

  const search = useEffectEvent((nextValue: string) => {
    if (nextValue !== defaultValue) {
      onSearch(nextValue);
    }
  });

  useEffect(() => {
    const timer = setTimeout(() => search(value.trim()), DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <Input
      type="search"
      size="sm"
      flex="1"
      minW="48"
      maxLength={100}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={event => setValue(event.target.value)}
    />
  );
};

export default SearchInput;
