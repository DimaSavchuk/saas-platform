import { Button, Stack } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { orgPath } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { useCreateOrganizationMutation } from '@/redux/api/organizationApi';
import { createOrganizationSchema } from '@/schemas/organizationSchemas';
import type { CreateOrganizationBody } from '@/types/api';
import ErrorAlert from './ErrorAlert';
import FormField from './FormField';
import Modal from './Modal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CreateOrganizationForm = ({ onClose }: Pick<Props, 'onClose'>) => {
  const navigate = useNavigate();
  const [createOrganization, { isLoading }] = useCreateOrganizationMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateOrganizationBody>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = async (values: CreateOrganizationBody) => {
    try {
      const { organization } = await createOrganization(values).unwrap();

      onClose();
      navigate(orgPath(organization.slug));
    } catch (error) {
      setError('root', { message: getErrorMessage(error) });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap={4}>
        <ErrorAlert message={errors.root?.message} />
        <FormField
          label="Назва"
          autoComplete="organization"
          error={errors.name?.message}
          {...register('name')}
        />
        <Button type="submit" loading={isLoading}>
          Створити
        </Button>
      </Stack>
    </form>
  );
};

const CreateOrganizationModal = ({ isOpen, onClose }: Props) => (
  <Modal title="Нова організація" isOpen={isOpen} onClose={onClose}>
    <CreateOrganizationForm onClose={onClose} />
  </Modal>
);

export default CreateOrganizationModal;
