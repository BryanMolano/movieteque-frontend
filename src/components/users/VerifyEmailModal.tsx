import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { movietequeApi } from '../../api/MovietequeApi';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';
import { Dialog, TextInput } from '../../design';
import type { User } from '../../interfaces/User';

interface Props {
  open: boolean;
  onClose: () => void;
  user: User | null | undefined;
}

export function VerifyEmailModal({ open, onClose, user }: Props) {
  const { showToast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<1 | 2>(1);
  const [verificationCode, setVerificationCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);

  // // Reiniciamos el estado cada vez que se abre el modal
  // useEffect(() => {
  //   if (open) {
  //     setStep(1);
  //     setVerificationCode('');
  //     setErrorMsg(undefined);
  //   }
  // }, [open]);

  const messageFrom = (error: Error): string => {
    const backendMessage = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
    return (Array.isArray(backendMessage) ? backendMessage[0] : backendMessage) || t('common.systemError');
  };

  // --- MUTACIÓN 1: ENVIAR CÓDIGO ---
  const sendCodeMutation = useMutation({
    mutationFn: async () => {
      // No mandamos body porque el backend lee el usuario del JWT
      const response = await movietequeApi.post(`/user/verify-email`);
      return response.data;
    },
    onSuccess: () => {
      setStep(2);
      showToast(t('verifyEmail.codeSent'), 'success');
    },
    onError: (error) => showToast(messageFrom(error), 'error')
  });

  // --- MUTACIÓN 2: VERIFICAR CÓDIGO ---
  const verifyCodeMutation = useMutation({
    mutationFn: async () => {
      const response = await movietequeApi.post(`/user/verify-email-code`, {
        verificationCode: verificationCode,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });

      showToast(t('verifyEmail.success'), 'success');
      onClose(); // Cerramos el modal al terminar
    },
    onError: (error) => {
      const message = messageFrom(error);
      if (/code|código/i.test(message)) setErrorMsg(message);
      else showToast(message, 'error');
    }
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    sendCodeMutation.mutate();
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      setErrorMsg(t('validation.required'));
      return;
    }
    verifyCodeMutation.mutate();
  };

  if (!user) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={step === 1 ? t('verifyEmail.titleStep1') : t('verifyEmail.titleStep2')}
      actions={[
        { label: t('verifyEmail.cancelBtn'), onSelect: onClose },
        step === 1
          ? { label: t('verifyEmail.sendBtn'), tone: 'primary', form: 'send-code', loading: sendCodeMutation.isPending }
          : { label: t('verifyEmail.verifyBtn'), tone: 'primary', form: 'verify-code', loading: verifyCodeMutation.isPending },
      ]}
    >
      {step === 1 ? (
        <form id="send-code" className="grid gap-2" onSubmit={handleStep1Submit}>
          <p>{t('verifyEmail.infoText')}</p>
          <p className="font-bold wrap-anywhere">{user.email}</p>
        </form>
      ) : (
        <form id="verify-code" className="grid gap-5" onSubmit={handleStep2Submit}>
          <p className="wrap-anywhere">{t('verifyEmail.descStep2', { email: user.email })}</p>
          <TextInput
            label={t('verifyEmail.codeLabel')}
            autoComplete="one-time-code"
            value={verificationCode}
            onChange={(e) => {
              setVerificationCode(e.target.value);
              if (errorMsg) setErrorMsg(undefined);
            }}
            error={errorMsg}
            disabled={verifyCodeMutation.isPending}
          />
        </form>
      )}
    </Dialog>
  );
}
