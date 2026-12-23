import { Link as ChakraLink } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import AuthForm from '@/components/AuthForm';
import FormField from '@/components/FormField';
import { ROUTER } from '@/constants/routes';
import { getApiError, getErrorMessage } from '@/helpers/apiError';
import { useAuthState, usePageTitle } from '@/hooks';
import { useRegisterMutation } from '@/redux/api/authApi';
import { registerSchema } from '@/schemas/authSchemas';
import type { RegisterBody } from '@/types/api';

const Register = () => {
  const [registerUser, { isLoading }] = useRegisterMutation();
  const authState = useAuthState();
  usePageTitle('Реєстрація');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterBody>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      organizationName: '',
      email: authState?.email ?? '',
      password: '',
    },
  });

  const onSubmit = async (values: RegisterBody) => {
    try {
      await registerUser(values).unwrap();
    } catch (error) {
      if (getApiError(error)?.message === 'Email in use') {
        setError(
          'email',
          { message: 'Цей email вже зареєстрований' },
          { shouldFocus: true }
        );
        return;
      }
      setError('root', { message: getErrorMessage(error) });
    }
  };

  return (
    <AuthForm
      title="Реєстрація"
      submitLabel="Створити акаунт"
      isLoading={isLoading}
      error={errors.root?.message}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          Вже є акаунт?{' '}
          <ChakraLink asChild variant="underline">
            <Link to={ROUTER.LOGIN} state={authState}>
              Увійти
            </Link>
          </ChakraLink>
        </>
      }
    >
      <FormField
        label="Ваше ім'я"
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <FormField
        label="Назва компанії"
        autoComplete="organization"
        error={errors.organizationName?.message}
        {...register('organizationName')}
      />
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <FormField
        label="Пароль"
        type="password"
        autoComplete="new-password"
        hint="Мінімум 8 символів, літера і цифра"
        error={errors.password?.message}
        {...register('password')}
      />
    </AuthForm>
  );
};

export default Register;
