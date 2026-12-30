import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  type GestureResponderHandlers,
} from 'react-native';

interface SheetAnimationOptions {
  visible: boolean;
  height: number;
  onClose: () => void;
}

interface SheetAnimation {
  mounted: boolean;
  offset: Animated.Value;
  dragHandlers: GestureResponderHandlers;
}

/** Abre e fecha o bottom sheet com animação, e deixa arrastá-lo para fechar. */
export function useSheetAnimation({
  visible,
  height,
  onClose,
}: SheetAnimationOptions): SheetAnimation {
  // Continua montado até a animação de saída acabar.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  /** 0 é aberto, 1 é fechado. */
  const [offset] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!mounted) return;
    const animation = Animated.timing(offset, {
      toValue: visible ? 0 : 1,
      duration: visible ? 280 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, mounted, offset]);

  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, { dx, dy }) =>
          dy > 6 && dy > Math.abs(dx),
        onPanResponderMove: (_, { dy }) =>
          offset.setValue(Math.max(0, dy / height)),
        onPanResponderRelease: (_, { dy, vy }) => {
          if (dy > height * 0.3 || vy > 0.8) onClose();
          else
            Animated.spring(offset, {
              toValue: 0,
              bounciness: 0,
              useNativeDriver: true,
            }).start();
        },
      }),
    [offset, onClose, height]
  );

  return { mounted, offset, dragHandlers: drag.panHandlers };
}
