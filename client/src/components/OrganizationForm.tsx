import { useState } from 'react';
import { Button, Heading, Stack, Text } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { orgSettingsPath } from '@/constants/routes';
import { getErrorMessage, getErrorStatus } from '@/helpers/apiError';
import { useUpdateOrganizationMutation } from '@/redux/api/organizationApi';
import {
  updateOrganizationSchema,
  type OrganizationFormValues,
} from '@/schemas/organizationSchemas';
import type { OrganizationSummary } from '@/types/api';
import Card from './Card';
import ErrorAlert from './ErrorAlert';
import FormField from './FormField';

interface Props {
  organization: OrganizationSummary;
}

interface SettingsState {
  isSaved?: boolean;
}

const OrganizationForm = ({ organization }: Props) => {
  const { name, slug } = organization;
  const navigate = useNavigate();
  const state = useLocation().state as SettingsState | null;
  const [isSaved, setIsSaved] = useState(Boolean(state?.isSaved));
  const [updateOrganization] = useUpdateOrganizationMutation();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<OrganizationFormValues>({
    resolver: zodResolver(updateOrganizationSchema),
    defaultValues: { name, slug },
  });

  const onSubmit = async (values: OrganizationFormValues) => {
    setIsSaved(false);

    try {
      const { organization: updated } = await updateOrganization({
        currentSlug: slug,
        ...values,
      }).unwrap();

      reset({ name: updated.name, slug: updated.slug });
      setIsSaved(true);

      if (updated.slug !== slug) {
        navigate(orgSettingsPath(updated.slug), {
          replace: true,
          state: { isSaved: true } satisfies SettingsState,
        });
      }
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        setError(
          'slug',
          { message: 'Ця адреса вже зайнята' },
          { shouldFocus: true }
        );
        return;
      }
      setError('root', {
        message: getErrorMessage(error, {
          403: 'У вас немає прав змінювати організацію',
        }),
      });
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap={4} maxW="md">
          <Heading as="h2" size="lg">
            Загальні
          </Heading>
          <ErrorAlert message={errors.root?.message} />
          <FormField
            label="Назва"
            error={errors.name?.message}
            {...register('name')}
          />
          <FormField
            label="Адреса (slug)"
            hint="Після зміни старі посилання на організацію перестануть працювати"
            autoComplete="off"
            error={errors.slug?.message}
            {...register('slug')}
          />
          <Button
            type="submit"
            alignSelf="flex-start"
            loading={isSubmitting}
            disabled={!isDirty}
          >
            Зберегти
          </Button>
          <Text role="status" fontSize="sm" color="ui.secondary">
            {isSaved && !isDirty && 'Зміни збережено'}
          </Text>
        </Stack>
      </form>
    </Card>
  );
};

export default OrganizationForm;
