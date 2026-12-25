import { useState } from 'react';
import { Loader, Modal, Text, UnstyledButton } from '@mantine/core';
import { useInViewport } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import styles from '../support.module.css';

export const MessageImage = ({ ticketId, messageId }: { ticketId: number; messageId: number }) => {
  const { ref, inViewport } = useInViewport<HTMLButtonElement>();
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  const link = useQuery({
    queryKey: ['support-attachment', ticketId, messageId],
    queryFn: async ({ signal }) => {
      const response = await axiosInstance.get<{ url: string }>(
        `/support/tickets/${ticketId}/messages/${messageId}/attachment`,
        { signal },
      );
      return response.data.url;
    },
    enabled: inViewport || opened,
    staleTime: 4 * 60 * 1000,
    gcTime: 0,
    retry: false,
  });

  const show = async () => {
    if (link.isStale || failed || !link.data) {
      setFailed(false);
      if ((await link.refetch()).isError) return;
    }
    setZoom(false);
    setOpened(true);
  };
  const onError = () => {
    setFailed(true);
    setOpened(false);
  };

  return (
    <>
      <UnstyledButton
        ref={ref}
        className={styles.thumbnail}
        onClick={show}
        disabled={link.isFetching}
        aria-label={failed || link.isError ? 'Загрузить изображение повторно' : 'Открыть изображение'}
      >
        {link.isFetching ? (
          <Loader size="sm" />
        ) : failed || link.isError ? (
          <Text size="sm" ta="center" p="sm">Не удалось загрузить изображение. Нажмите для повтора.</Text>
        ) : link.data && (
          <img src={link.data} alt="Вложение пациента" referrerPolicy="no-referrer" onError={onError} />
        )}
      </UnstyledButton>
      {opened && link.data && (
        <Modal
          opened
          onClose={() => setOpened(false)}
          title={`Изображение · Обращение №${ticketId}`}
          size="auto"
          centered
          closeButtonProps={{ 'aria-label': 'Закрыть изображение' }}
        >
          <div className={styles.imageViewport}>
            <UnstyledButton
              className={styles.imageZoom}
              data-zoom={zoom}
              aria-label={zoom ? 'Уменьшить изображение' : 'Увеличить изображение'}
              onClick={() => setZoom(!zoom)}
            >
              <img src={link.data} alt="Вложение пациента" referrerPolicy="no-referrer" onError={onError} />
            </UnstyledButton>
          </div>
        </Modal>
      )}
    </>
  );
};
