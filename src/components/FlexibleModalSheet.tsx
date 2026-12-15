import React, { useEffect } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Radius, Spacing } from '@/theme/tokens';

const { height: INITIAL_SCREEN_HEIGHT } = Dimensions.get('screen');
const HALF_HEIGHT = Math.round(INITIAL_SCREEN_HEIGHT * 0.56);
const DISMISS_THRESHOLD = Math.round(INITIAL_SCREEN_HEIGHT * 0.34);

const SPRING_CONFIG = {
  damping: 24,
  stiffness: 240,
  mass: 0.9,
};

interface FlexibleModalSheetProps {
  onClose: () => void;
  header: React.ReactNode;
  children: React.ReactNode;
}

export function FlexibleModalSheet({
  onClose,
  header,
  children,
}: FlexibleModalSheetProps) {
  const insets = useSafeAreaInsets();
  const fullHeight = useSharedValue(INITIAL_SCREEN_HEIGHT);
  const sheetHeight = useSharedValue(0);
  const startHeight = useSharedValue(HALF_HEIGHT);

  useEffect(() => {
    sheetHeight.set(withSpring(HALF_HEIGHT, SPRING_CONFIG));
  }, [sheetHeight]);

  const dismissWithAnimation = () => {
    sheetHeight.set(
      withTiming(0, { duration: 200 }, (finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(onClose);
        }
      })
    );
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startHeight.set(sheetHeight.get());
    })
    .onUpdate((event) => {
      const next = startHeight.get() - event.translationY;
      sheetHeight.set(Math.max(120, Math.min(fullHeight.get(), next)));
    })
    .onEnd((event) => {
      const maxH = fullHeight.get();
      if (sheetHeight.get() < DISMISS_THRESHOLD || event.velocityY > 950) {
        sheetHeight.set(
          withTiming(0, { duration: 180 }, (finished) => {
            'worklet';
            if (finished) {
              scheduleOnRN(onClose);
            }
          })
        );
        return;
      }

      const midPoint = (HALF_HEIGHT + maxH) / 2;
      if (event.velocityY < -500 || sheetHeight.get() >= midPoint) {
        sheetHeight.set(withSpring(maxH, SPRING_CONFIG));
      } else {
        sheetHeight.set(withSpring(HALF_HEIGHT, SPRING_CONFIG));
      }
    });

  const tapNotchGesture = Gesture.Tap().onEnd(() => {
    const maxH = fullHeight.get();
    const midPoint = (HALF_HEIGHT + maxH) / 2;
    const target = sheetHeight.get() >= midPoint ? HALF_HEIGHT : maxH;
    sheetHeight.set(withSpring(target, SPRING_CONFIG));
  });

  const notchGesture = Gesture.Race(panGesture, tapNotchGesture);

  const animatedSheetStyle = useAnimatedStyle(() => {
    const h = sheetHeight.get();
    const maxH = fullHeight.get();
    const radius = interpolate(h, [HALF_HEIGHT, maxH], [28, 0], Extrapolation.CLAMP);
    const topPad = interpolate(
      h,
      [HALF_HEIGHT, maxH],
      [Spacing.sm, Math.max(insets.top, Spacing.sm)],
      Extrapolation.CLAMP
    );

    return {
      height: h,
      borderTopLeftRadius: radius,
      borderTopRightRadius: radius,
      paddingTop: topPad,
    };
  });

  return (
    <View
      style={styles.overlay}
      onLayout={(e) => {
        const measured = e.nativeEvent.layout.height;
        if (measured > 0) {
          fullHeight.set(measured);
        }
      }}
    >
      <Pressable style={styles.backdrop} onPress={dismissWithAnimation} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrap}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.sheet, animatedSheetStyle]}>
          <GestureDetector gesture={notchGesture}>
            <View style={styles.notchHitArea}>
              <View style={styles.notchBar} />
            </View>
          </GestureDetector>

          {header}

          <View style={styles.body}>{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  keyboardWrap: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.bg.modal,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  notchHitArea: {
    paddingTop: 6,
    paddingBottom: 8,
    alignItems: 'center',
  },
  notchBar: {
    width: 44,
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: '#52525B',
    alignSelf: 'center',
  },
  body: {
    flex: 1,
  },
});
