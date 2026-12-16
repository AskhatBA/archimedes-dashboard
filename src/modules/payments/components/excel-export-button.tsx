import { Badge, Button, Loader, Tooltip } from '@mantine/core';
import { IconCircleCheck, IconFileSpreadsheet } from '@tabler/icons-react';

const countFormat = new Intl.NumberFormat('ru-KZ');

type Props = {
  /** Sheet the workbook opens on, for the tooltip. */
  purposeLabel: string;
  /** Rows the current filters match; `undefined` while they are loading. */
  rows: number | undefined;
  pending: boolean;
  /** The file was just handed to the browser. */
  done: boolean;
  disabled: boolean;
  onClick: () => void;
};

export const ExcelExportButton = ({ purposeLabel, rows, pending, done, disabled, onClick }: Props) => {
  const empty = rows === 0;
  const tooltip = empty
    ? 'По этим фильтрам выгружать нечего'
    : `Лист «${purposeLabel}» с текущими фильтрами, плюс чеки и сводка`;

  return (
    <Tooltip label={tooltip} withArrow openDelay={300} disabled={pending}>
      <Button
        color="green.8"
        variant={done ? 'light' : 'filled'}
        radius="md"
        size="sm"
        style={{ flexShrink: 0 }}
        disabled={disabled || empty}
        aria-busy={pending}
        // Not Mantine's `loading`, which blanks the label: the operator should see the file
        // is being prepared rather than a bare spinner.
        onClick={pending ? undefined : onClick}
        leftSection={
          pending ? (
            <Loader size={14} color="white" />
          ) : done ? (
            <IconCircleCheck size={18} />
          ) : (
            <IconFileSpreadsheet size={18} />
          )
        }
        rightSection={
          !pending && !done && rows !== undefined && rows > 0 ? (
            <Badge size="sm" variant="white" color="green.8" radius="sm" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {countFormat.format(rows)}
            </Badge>
          ) : undefined
        }
      >
        {pending ? 'Готовим файл…' : done ? 'Файл скачан' : 'Скачать Excel'}
      </Button>
    </Tooltip>
  );
};
