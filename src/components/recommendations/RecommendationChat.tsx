import { useTranslation } from 'react-i18next';
import { ChatComposer, ChatDivider, ChatMessage, Panel, SystemMessage } from '../../design';
import type { Member } from '../../interfaces/Member';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { Message } from '../../interfaces/Message';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { movietequeApi } from '../../api/MovietequeApi';
import { io, Socket } from 'socket.io-client';
import type { RecommendationComplete } from '../../interfaces/RecommendationComplete';
import type { User } from '../../interfaces/User';
import { isSameDay, getDateDividerLabel, formatTime } from '../../utils/DateUtils';

interface RecommendationChatProps {
  currentMember: Member | undefined;
  recommendation: RecommendationComplete | undefined;
}

export function RecommendationChat({ recommendation, currentMember }: RecommendationChatProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);


  useEffect(() => {
    const token = localStorage.getItem('movieteque-token') || '';
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3030/api';
    const socketUrl = apiUrl.replace(/\/api$/, '');

    const socket = io(socketUrl, {
      auth: {
        token: token
      }
    })

    socketRef.current = socket;


    socket.on('connection-ready', () => {
      console.log('Conexión establecida, uniendo a la sala:', recommendation?.id);
      socket.emit('join-room', recommendation?.id);
    })


    socket.on('message-from-server', (nuevoMensaje) => {
      queryClient.setQueryData(
        ['recommendation-messages', recommendation?.id],
        (mensajesViejos: Message[] | undefined) => {
          if (!mensajesViejos) return [nuevoMensaje];
          return [...mensajesViejos, nuevoMensaje];
        }
      );
    });

    socket.on('connect_error', (err) => {
      console.error('Error de conexión:', err.message);
    });
    return () => {
      socket.emit('leave-room', recommendation?.id);
      socket.disconnect();
    };
  }, [recommendation, queryClient]);



  const { data: messagesFromDB, isLoading } = useQuery({
    queryKey: ['recommendation-messages', recommendation?.id],
    queryFn: async () => (await movietequeApi.get<Message[]>(`/recommendation/${recommendation?.group.id}/${recommendation?.id}/messages`)).data,
  })


  const scrollToBottom = () => {
    // Solo baja el chat: scrollIntoView movía también la página en el teléfono (E22)
    const box = messagesEndRef.current?.parentElement;
    box?.scrollTo({ top: box.scrollHeight });
  }


  useEffect(() => {
    scrollToBottom();
  }, [messagesFromDB]);

  // Con la pestaña de interacciones abierta el chat no tiene tamaño y no puede bajar: baja al volver a verse.
  useEffect(() => {
    const box = messagesEndRef.current?.parentElement;
    if (!box) return;
    let height = box.clientHeight;
    const watch = new ResizeObserver(() => {
      if (height === 0 && box.clientHeight > 0) scrollToBottom();
      height = box.clientHeight;
    });
    watch.observe(box);
    return () => watch.disconnect();
  }, []);


  const handleSendMessage = () => {
    if (!inputMessage.trim() || !socketRef.current) return;

    socketRef.current.emit('message-from-client', {
      recommendationId: recommendation?.id,
      message: inputMessage
    });

    setInputMessage('');
  };


  const getSenderInfo = (messageUser: User) => {
    const member = recommendation?.group.members.find(m => m.user.id === messageUser.id);
    return {
      name: member?.nickname || messageUser.username,
      imgUrl: messageUser.imgUrl || '/assets/placeholder-avatar.png'
    };
  };
  if (!recommendation) return null;

  return (
    <Panel
      title={t('chat.title')}
      meta={recommendation.movie.name}
      scroll
      sunken
      footer={<ChatComposer value={inputMessage} onChange={setInputMessage} onSend={handleSendMessage} placeholder={t('chat.inputPlaceholder')} sendLabel={t('chat.send')} />}
    >
      {isLoading && <SystemMessage inline kind="loading">{t('chat.loading')}</SystemMessage>}
      <div className="flex flex-col gap-6">
        {messagesFromDB?.map((msg, index, array) => {
          const sender = getSenderInfo(msg.user);
          return (
            <Fragment key={msg.id}>
              {(index === 0 || !isSameDay(msg.createdAt, array[index - 1].createdAt)) && <ChatDivider>{getDateDividerLabel(msg.createdAt, t)}</ChatDivider>}
              <ChatMessage author={sender.name} time={formatTime(msg.createdAt)} avatarSrc={sender.imgUrl} own={msg.user.id === currentMember?.user.id}>{msg.message}</ChatMessage>
            </Fragment>
          );
        })}
      </div>
      <div ref={messagesEndRef} />
    </Panel>
  );
}
