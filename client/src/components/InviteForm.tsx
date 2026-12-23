import { Button, Field, Flex, Stack } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { getAssignableRoles } from '@/constants/roles';
import { getApiError, getErrorMessage } from '@/helpers/apiError';
import { useCreateInvitationMutation } from '@/redux/api/invitationApi';
import { createInvitationSchema } from '@/schemas/invitationSchemas';
import type { CreateInvitationBody, Invitation, Role } from '@/types/api';
import ErrorAlert from './ErrorAlert';
import FormField from './FormField';
import InviteLink from './InviteLink';
import RoleSelect from './RoleSelect';

interface Props {
  slug: string;
  myRole: Role;
  activeInvitations: Invitation[];
}

const EMAIL_ERRORS: Record<string, string> = {
  'User is already a member': 'Цей користувач вже є в організації',
  'Invitation already sent':
    'Для цього email вже є активне запрошення. Відкличте його, щоб створити нове',
};

const InviteForm = ({ slug, myRole, activeInvitations }: Props) => {
  const [createInvitation, { isLoading, data }] = useCreateInvitationMutation();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<CreateInvitationBody>({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: { email: '', role: 'MEMBER' },
  });

  const isLinkActive = activeInvitations.some(
    ({ id }) => id === data?.invitation.id
  );

  const onSubmit = async (values: CreateInvitationBody) => {
    try {
      await createInvitation({ slug, ...values }).unwrap();
      reset();
    } catch (error) {
      const emailError = EMAIL_ERRORS[getApiError(error)?.message ?? ''];

      if (emailError) {
        setError('email', { message: emailError }, { shouldFocus: true });
        return;
      }
      setError('root', {
        message: getErrorMessage(error, {
          403: 'У вас немає прав запрошувати з цією роллю',
        }),
      });
    }
  };

  return (
    <Stack gap={4}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap={4}>
          <ErrorAlert message={errors.root?.message} />
          <Flex gap={3} align="flex-start" wrap="wrap">
            <Flex flex="1" minW="56">
              <FormField
                label="Email"
                type="email"
                autoComplete="off"
                error={errors.email?.message}
                {...register('email')}
              />
            </Flex>
            <Field.Root w="auto">
              <Field.Label>Роль</Field.Label>
              <RoleSelect
                roles={getAssignableRoles(myRole)}
                {...register('role')}
              />
            </Field.Root>
            <Button type="submit" loading={isLoading} mt={{ md: '26px' }}>
              Запросити
            </Button>
          </Flex>
        </Stack>
      </form>
      {data && isLinkActive && (
        <InviteLink
          key={data.invitation.id}
          email={data.invitation.email}
          isEmailSent={data.emailSent}
          url={data.inviteUrl}
        />
      )}
    </Stack>
  );
};

export default InviteForm;
