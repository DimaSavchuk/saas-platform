import { useState } from 'react';
import { Button, Heading, Stack, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { useDeleteOrganizationMutation } from '@/redux/api/organizationApi';
import type { OrganizationSummary } from '@/types/api';
import Card from './Card';
import ConfirmModal from './ConfirmModal';
import FormField from './FormField';

interface Props {
  organization: OrganizationSummary;
}

const DeleteOrganizationCard = ({ organization }: Props) => {
  const { name, slug } = organization;
  const navigate = useNavigate();
  const [deleteOrganization, { isLoading, error }] =
    useDeleteOrganizationMutation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const handleClose = () => {
    setIsConfirmOpen(false);
    setConfirmation('');
  };

  const handleConfirm = async () => {
    const result = await deleteOrganization(slug);

    if (!result.error) {
      navigate(ROUTER.HOME, { replace: true });
    }
  };

  return (
    <Card>
      <Stack gap={4} align="flex-start">
        <Heading as="h2" size="lg">
          Видалити організацію
        </Heading>
        <Text color="ui.secondary">
          Усі учасники втратять доступ до проєктів і задач. Відновити
          організацію через застосунок не можна.
        </Text>
        <Button colorPalette="red" onClick={() => setIsConfirmOpen(true)}>
          Видалити організацію
        </Button>
      </Stack>
      {isConfirmOpen && (
        <ConfirmModal
          title="Видалити організацію?"
          text={`Щоб підтвердити, введіть назву: ${name}`}
          confirmLabel="Видалити"
          isOpen
          isLoading={isLoading}
          isConfirmDisabled={confirmation.trim() !== name}
          error={
            error
              ? getErrorMessage(error, {
                  403: 'Видалити організацію може лише власник',
                })
              : null
          }
          onConfirm={handleConfirm}
          onClose={handleClose}
        >
          <FormField
            label="Назва організації"
            autoComplete="off"
            value={confirmation}
            onChange={event => setConfirmation(event.target.value)}
          />
        </ConfirmModal>
      )}
    </Card>
  );
};

export default DeleteOrganizationCard;
