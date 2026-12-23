import { useState } from 'react';
import { Button, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { getErrorMessage } from '@/helpers/apiError';
import { useAuth } from '@/hooks';
import {
  useGetMembersQuery,
  useTransferOwnershipMutation,
} from '@/redux/api/organizationApi';
import type { OrganizationSummary } from '@/types/api';
import Card from './Card';
import ConfirmModal from './ConfirmModal';
import ErrorAlert from './ErrorAlert';
import Select from './Select';

interface Props {
  organization: OrganizationSummary;
}

const TransferOwnershipCard = ({ organization }: Props) => {
  const { slug } = organization;
  const { user } = useAuth();
  const {
    data: members = [],
    isLoading: isMembersLoading,
    error: membersError,
  } = useGetMembersQuery(slug, { refetchOnMountOrArgChange: true });
  const [transferOwnership, { isLoading, error }] =
    useTransferOwnershipMutation();
  const [memberId, setMemberId] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const candidates = members.filter(({ userId }) => userId !== user?.id);
  const selected = candidates.find(({ id }) => id === memberId);

  const handleConfirm = async () => {
    const result = await transferOwnership({ slug, memberId });

    if (!result.error) {
      setIsConfirmOpen(false);
    }
  };

  return (
    <Card>
      <Stack gap={4}>
        <Heading as="h2" size="lg">
          Передати власність
        </Heading>
        <Text color="ui.secondary">
          Обраний учасник стане власником, а ви станете адміністратором.
        </Text>
        <ErrorAlert
          message={membersError ? getErrorMessage(membersError) : null}
        />
        {!isMembersLoading && !membersError && candidates.length === 0 ? (
          <Text fontSize="sm">Спершу запросіть когось в організацію.</Text>
        ) : (
          <Flex gap={3} wrap="wrap">
            <Select
              width="64"
              aria-label="Новий власник"
              options={[
                { value: '', label: 'Оберіть учасника' },
                ...candidates.map(({ id, name, email }) => ({
                  value: id,
                  label: `${name} (${email})`,
                })),
              ]}
              value={memberId}
              onChange={event => setMemberId(event.target.value)}
            />
            <Button
              variant="outline"
              disabled={!selected}
              onClick={() => setIsConfirmOpen(true)}
            >
              Передати
            </Button>
          </Flex>
        )}
      </Stack>
      {isConfirmOpen && selected && (
        <ConfirmModal
          title="Передати власність?"
          text={`Власником «${organization.name}» стане ${selected.name}. Повернути власність зможе лише новий власник.`}
          confirmLabel="Передати"
          isOpen
          isLoading={isLoading}
          error={
            error
              ? getErrorMessage(error, {
                  403: 'Передати власність може лише власник',
                  404: 'Учасника вже немає в організації',
                })
              : null
          }
          onConfirm={handleConfirm}
          onClose={() => setIsConfirmOpen(false)}
        />
      )}
    </Card>
  );
};

export default TransferOwnershipCard;
