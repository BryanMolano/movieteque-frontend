import { useState } from 'react';
import { AccessCard, Button, TextInput } from '../design';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { movietequeApi } from '../api/MovietequeApi';
import { useToast } from '../contexts/ToastContext';
import { useTranslation } from 'react-i18next';
import { Footer } from '../utils/Footer';

interface FormErrorEmail {
  email?: string;
}
interface FormErrors {
  resetToken?: string;
  newPassword?: string;
}

export function ForgotPassword() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useTranslation();

  const [step, setStep] = useState<1 | 2>(1);
  const [savedEmail, setSavedEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [formErrorEmail, setFormErrorEmail] = useState<FormErrorEmail>({});

  const sendToken = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/auth/forgot-password`, { email: savedEmail });
      return response.data;
    },
    onSuccess: () => {
      setStep(2);
      showToast(t('forgotPassword.codeSent'), 'success');
    },
    onError: (error) => {
      let isSpecificFieldError = false;
      const newErrors: FormErrorEmail = {};

      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.message;

        if (Array.isArray(backendMessage)) {
          backendMessage.forEach((msg: string) => {
            if (msg.toLowerCase().includes('email')) newErrors.email = msg;
          });
        } else if (typeof backendMessage === 'string') {
          const lowermsg = backendMessage.toLowerCase();
          if (lowermsg.includes('email') || lowermsg.includes('account')) {
            newErrors.email = backendMessage;
            isSpecificFieldError = true;
          }

          if (!isSpecificFieldError) {
            showToast(backendMessage, 'error');
          }
        }
      } else {
        showToast(t('common.systemError'), 'error');
      }
      setFormErrorEmail(newErrors);
    }
  });

  const resetPassword = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/auth/reset-password`, {
        email: savedEmail,
        resetToken: resetToken,
        newPassword: newPassword
      });
      return response.data;
    },
    onSuccess: () => {
      showToast(t('forgotPassword.success'), 'success');
      navigate('/login');
    },
    onError: (error) => {
      let isSpecificFieldError = false;
      const newErrors: FormErrors = {};

      if (axios.isAxiosError(error) && error.response) {
        const backendMessage = error.response.data?.message;

        if (Array.isArray(backendMessage)) {
          backendMessage.forEach((msg: string) => {
            if (msg.toLowerCase().includes('token')) newErrors.resetToken = msg;
            if (msg.toLowerCase().includes('password')) newErrors.newPassword = msg;
          });
        } else if (typeof backendMessage === 'string') {
          const lowermsg = backendMessage.toLowerCase();
          if (lowermsg.includes('token')) {
            newErrors.resetToken = backendMessage;
            isSpecificFieldError = true;
          } else if (lowermsg.includes('password')) {
            newErrors.newPassword = backendMessage;
            isSpecificFieldError = true;
          }

          if (!isSpecificFieldError) {
            showToast(backendMessage, 'error');
          }
        }
      } else {
        showToast(t('common.systemError'), 'error');
      }
      setFormErrors(newErrors);
    }
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!savedEmail.trim()) {
      setFormErrorEmail({ email: t('validation.emailRequired') });
      return;
    }
    sendToken.mutate();
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken.trim() || !newPassword.trim()) {
      setFormErrors({
        resetToken: !resetToken.trim() ? t('validation.required') : undefined,
        newPassword: !newPassword.trim() ? t('validation.required') : undefined,
      });
      return;
    }
    resetPassword.mutate();
  };

  const busy = sendToken.isPending || resetPassword.isPending;

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="grid flex-1 place-items-center px-4 py-16 md:py-24">
        <AccessCard
          status={step === 1 ? t('forgotPassword.titleStep1') : t('forgotPassword.titleStep2')}
          description={step === 1 ? t('forgotPassword.descStep1') : t('forgotPassword.descStep2', { email: savedEmail })}
          footer={`< ${t('forgotPassword.backToLogin')}`}
          onFooter={() => navigate('/login')}
          footerDisabled={busy}
        >
          {step === 1 ? (
            <form onSubmit={handleStep1Submit} className="grid gap-5">
              <TextInput
                label={t('forgotPassword.emailLabel')}
                type="email"
                value={savedEmail}
                onChange={(e) => {
                  setSavedEmail(e.target.value);
                  if (formErrorEmail.email) setFormErrorEmail({});
                }}
                error={formErrorEmail.email}
                disabled={busy}
              />
              <Button type="submit" variant="primary" size="lg" block loading={busy} loadingLabel={t('forgotPassword.sendingBtn')}>
                {t('forgotPassword.sendBtn')}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="grid gap-5">
              <TextInput
                label={t('forgotPassword.tokenLabel')}
                autoComplete="one-time-code"
                value={resetToken}
                onChange={(e) => {
                  setResetToken(e.target.value);
                  if (formErrors.resetToken) setFormErrors({ ...formErrors, resetToken: undefined });
                }}
                error={formErrors.resetToken}
                disabled={busy}
              />
              <TextInput
                label={t('forgotPassword.newPasswordLabel')}
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (formErrors.newPassword) setFormErrors({ ...formErrors, newPassword: undefined });
                }}
                error={formErrors.newPassword}
                disabled={busy}
              />
              <Button type="submit" variant="primary" size="lg" block loading={busy} loadingLabel={t('forgotPassword.savingBtn')}>
                {t('forgotPassword.executeBtn')}
              </Button>
            </form>
          )}
        </AccessCard>
      </main>
      <Footer />
    </div>
  );
}
