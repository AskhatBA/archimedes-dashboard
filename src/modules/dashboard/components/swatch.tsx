import { Box } from '@mantine/core';
import styles from '../dashboard.module.css';

export const Swatch = ({ color }: { color: string }) => (
  <Box className={styles.swatch} __vars={{ '--swatch-color': color }} aria-hidden />
);
