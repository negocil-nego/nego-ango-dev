import { StyleSheet } from 'react-native';

/** O cartão, igual nos serviços e nas opções. */
export const cardStyles = StyleSheet.create({
  card: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
});
