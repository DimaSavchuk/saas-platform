import { useEffect, useEffectEvent } from 'react';
import { Button, Flex, Text } from '@chakra-ui/react';
import type { Pagination as PaginationData } from '@/types/api';

interface Props {
  pagination: PaginationData;
  page: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ pagination, page, onPageChange }: Props) => {
  const { totalPages } = pagination;
  const lastPage = Math.max(1, totalPages);
  const isLoaded = pagination.page === page;
  const goToLastPage = useEffectEvent(() => onPageChange(lastPage));

  useEffect(() => {
    if (isLoaded && page > lastPage) {
      goToLastPage();
    }
  }, [isLoaded, page, lastPage]);

  if (totalPages <= 1) {
    return null;
  }

  return (
    <Flex
      as="nav"
      aria-label="Сторінки"
      align="center"
      justify="center"
      gap={3}
    >
      <Button
        size="xs"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Назад
      </Button>
      <Text fontSize="sm" color="ui.secondary">
        Сторінка {page} з {totalPages}
      </Text>
      <Button
        size="xs"
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Далі
      </Button>
    </Flex>
  );
};

export default Pagination;
