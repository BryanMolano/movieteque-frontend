import { useEffect, useState } from 'react';
import { AccessCard, Button, Checkbox, TextInput } from '../design';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { movietequeApi } from '../api/MovietequeApi';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { Footer } from '../utils/Footer';

const loginSchema = z.object({
  email: z.string()
    .min(1, { message: 'validation.emailRequired' })
    .email({ message: 'validation.emailInvalid' }),
  password: z.string().min(6, { message: 'validation.passwordMin' }),
  username: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function Login() {
  const { showToast } = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isLoginView, setIsLoginView] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [searchParams] = useSearchParams();

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    clearErrors();
    setTermsAccepted(false);
  };

  const { register, handleSubmit, formState: { errors }, setError, clearErrors } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const movietequeAuthToken = localStorage.getItem('movieteque-token');
    if (movietequeAuthToken) navigate('/dashboard', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const inviteToken = searchParams.get('invite');
    if (inviteToken) {
      localStorage.setItem('pending-invite', inviteToken);
    }
  }, [searchParams]);

  const authMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const endpoint = isLoginView ? '/auth/login' : '/auth/register';
      const payload = isLoginView
        ? { email: data.email, password: data.password }
        : { email: data.email, password: data.password, username: data.username };

      const response = await movietequeApi.post(endpoint, payload);
      return response.data;
    },
    onSuccess: (data) => {
      localStorage.setItem('movieteque-token', data.token);
      localStorage.setItem('movieteque-user', JSON.stringify({ id: data.id, email: data.email }));
      navigate('/dashboard', { replace: true });
    },
    onError: (error) => {
      let isSpecificFieldError = false;
      let generalErrorMessage = t('login.connectionError');

      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data.message;

        if (Array.isArray(backendMessage)) {
          backendMessage.forEach((msg: string) => {
            const lowerMsg = msg.toLowerCase();
            if (lowerMsg.includes('email')) {
              setError('email', { type: 'server', message: msg });
              isSpecificFieldError = true;
            }
            if (lowerMsg.includes('password')) {
              setError('password', { type: 'server', message: msg });
              isSpecificFieldError = true;
            }
            if (lowerMsg.includes('username')) {
              setError('username', { type: 'server', message: msg });
              isSpecificFieldError = true;
            }
          });
        }
        else if (typeof backendMessage === 'string') {
          const lowerMsg = backendMessage.toLowerCase();
          if (lowerMsg.includes('email')) {
            setError('email', { type: 'server', message: backendMessage });
            isSpecificFieldError = true;
          } else if (lowerMsg.includes('password')) {
            setError('password', { type: 'server', message: backendMessage });
            isSpecificFieldError = true;
          } else if (lowerMsg.includes('username')) {
            setError('username', { type: 'server', message: backendMessage });
            isSpecificFieldError = true;
          } else {
            generalErrorMessage = backendMessage;
          }
        }
      }

      if (!isSpecificFieldError) {
        showToast(generalErrorMessage, 'error');
      }
    }
  });

  const onSubmit = (data: LoginFormData) => {
    if (!isLoginView && (!data.username || data.username.trim() === '')) {
      setError('username', { type: 'manual', message: 'validation.usernameRequired' });
      return;
    }
    authMutation.mutate(data);
  };

  const isSubmitDisabled = authMutation.isPending || (!isLoginView && !termsAccepted);

  const message = (key?: string) => (key ? (key.includes(' ') ? key : t(key)) : undefined);
  const busy = authMutation.isPending;

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="grid flex-1 place-items-center px-4 py-16 md:py-24">
        <AccessCard
          status={isLoginView ? t('login.signInView') : t('login.signUpView')}
          footer={`> ${isLoginView ? t('login.noAccount') : t('login.hasAccount')}`}
          onFooter={toggleView}
          footerDisabled={busy}
        >
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
            {!isLoginView && (
              <TextInput label={t('login.usernameLabel')} {...register('username')} error={message(errors.username?.message)} disabled={busy} />
            )}
            <TextInput label={t('login.emailLabel')} type="email" {...register('email')} error={message(errors.email?.message)} disabled={busy} />
            <TextInput label={t('login.passwordLabel')} type="password" {...register('password')} error={message(errors.password?.message)} disabled={busy} />

            {isLoginView && (
              <Link to="/forgotPassword" className="link -mt-2 justify-self-end text-data">{t('login.forgotPasswordBtn')}</Link>
            )}

            {!isLoginView && (
              <Checkbox checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} disabled={busy}>
                {t('login.acceptTermsText')}{' '}
                <a className="link" href="/about?tab=privacy" target="_blank" rel="noreferrer">{t('login.privacyLink')}</a>{' '}
                {t('login.and')}{' '}
                <a className="link" href="/about?tab=terms" target="_blank" rel="noreferrer">{t('login.termsLink')}</a>.
              </Checkbox>
            )}

            <Button type="submit" variant="primary" size="lg" block loading={busy} loadingLabel={t('login.processing')} disabled={isSubmitDisabled}>
              {isLoginView ? t('login.enterBtn') : t('login.registerBtn')}
            </Button>
          </form>
        </AccessCard>
      </main>
      <Footer />
    </div>
  );
}
