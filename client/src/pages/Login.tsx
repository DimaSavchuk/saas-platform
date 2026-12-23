import { Link as ChakraLink } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import AuthForm from '@/components/AuthForm';
import FormField from '@/components/FormField';
import { ROUTER } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { useAuthState, usePageTitle } from '@/hooks';
import { useLoginMutation } from '@/redux/api/authApi';
import { loginSchema } from '@/schemas/authSchemas';
import type { Credentials } from '@/types/api';

const Login = () => {
  const [login, { isLoading }] = useLoginMutation();
  const authState = useAuthState();
  usePageTitle('Вхід');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Credentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: authState?.email ?? '', password: '' },
  });

  const onSubmit = async (values: Credentials) => {
    try {
      await login(values).unwrap();
    } catch (error) {
      setError('root', {
        message: getErrorMessage(error, {
          401: 'Неправильний email або пароль',
        }),
      });
    }
  };

  return (
    <AuthForm
      title="Вхід"
      submitLabel="Увійти"
      isLoading={isLoading}
      error={errors.root?.message}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          Ще немає акаунта?{' '}
          <ChakraLink asChild variant="underline">
            <Link to={ROUTER.REGISTER} state={authState}>
              Зареєструватися
            </Link>
          </ChakraLink>
        </>
      }
    >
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
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
    </AuthForm>
  );
};

export default Login;
