import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Radius, Spacing } from '@/theme/tokens';

export const CARD_HEIGHT = 222;
export const SLOT_STEP = 74;

const FLOAT_SPRING = {
  damping: 20,
  stiffness: 240,
  mass: 0.85,
};

const SHIFT_SPRING = {
  damping: 20,
  stiffness: 210,
  mass: 0.9,
};

interface InteractiveWalletCardProps {
  id: string;
  bankName: string;
  productName: string;
  currency: string;
  symbol: string;
  backgroundColor: string;
  accentColor?: string;
  cardImageUri?: string | null;
  totalCards: number;
  initialSlot: number;
  positions: SharedValue<Record<string, number>>;
  activeCardId: SharedValue<string | null>;
  onPress: () => void;
  onReorder: (orderedIds: string[]) => void;
}

export function InteractiveWalletCard({
  id,
  bankName,
  productName,
  currency,
  symbol,
  backgroundColor,
  accentColor,
  cardImageUri,
  totalCards,
  initialSlot,
  positions,
  activeCardId,
  onPress,
  onReorder,
}: InteractiveWalletCardProps) {
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(initialSlot * SLOT_STEP);
  const startSlot = useSharedValue(initialSlot);

  const panGesture = Gesture.Pan()
    .activateAfterLongPress(110)
    .onStart(() => {
      const currentPos = positions.get()[id] ?? initialSlot;
      startSlot.set(currentPos);
      dragX.set(0);
      dragY.set(currentPos * SLOT_STEP);
      activeCardId.set(id);
    })
    .onUpdate((event) => {
      const baseTop = startSlot.get() * SLOT_STEP;
      const nextY = baseTop + event.translationY;
      dragX.set(event.translationX);
      dragY.set(nextY);

      const targetSlot = Math.max(
        0,
        Math.min(totalCards - 1, Math.round(nextY / SLOT_STEP))
      );

      const currentMap = positions.get();
      const oldSlot = currentMap[id] ?? startSlot.get();

      if (targetSlot !== oldSlot) {
        const updated: Record<string, number> = {};
        const keys = Object.keys(currentMap);
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          const s = currentMap[k];
          if (k === id) {
            updated[k] = targetSlot;
          } else if (targetSlot > oldSlot && s > oldSlot && s <= targetSlot) {
            updated[k] = s - 1;
          } else if (targetSlot < oldSlot && s >= targetSlot && s < oldSlot) {
            updated[k] = s + 1;
          } else {
            updated[k] = s;
          }
        }
        positions.set(updated);
      }
    })
    .onFinalize(() => {
      activeCardId.set(null);
      const map = positions.get();
      const ordered = Object.keys(map).sort((a, b) => map[a] - map[b]);
      if (ordered.length > 0) {
        scheduleOnRN(onReorder, ordered);
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    scheduleOnRN(onPress);
  });

  const combinedGesture = Gesture.Race(panGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const isDragging = activeCardId.get() === id;
    const slot = positions.get()[id] ?? initialSlot;
    const isBottomFrontCard = slot === totalCards - 1;

    if (isDragging) {
      const tx = dragX.get();
      const ty = dragY.get();
      const tiltDeg = Math.max(-6, Math.min(6, tx * 0.035));

      return {
        transform: [
          { translateX: tx },
          { translateY: ty },
          { scale: withSpring(1.045, FLOAT_SPRING) },
          { rotateZ: `${tiltDeg}deg` },
        ],
        zIndex: 100,
        elevation: 20,
        shadowOpacity: 0.65,
        shadowRadius: 20,
        borderColor: 'rgba(255,255,255,0.22)',
      };
    }

    return {
      transform: [
        { translateX: withSpring(0, SHIFT_SPRING) },
        { translateY: withSpring(slot * SLOT_STEP, SHIFT_SPRING) },
        { scale: withSpring(1, SHIFT_SPRING) },
        { rotateZ: '0deg' },
      ],
      zIndex: slot + 1,
      elevation: 6,
      shadowOpacity: 0.45,
      shadowRadius: 12,
      borderColor: isBottomFrontCard
        ? 'rgba(255,255,255,0.12)'
        : 'rgba(255,255,255,0.06)',
    };
  });

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View
        style={[
          styles.walletCard,
          { backgroundColor },
          animatedStyle,
        ]}
      >
        {cardImageUri ? (
          <>
            <Image
              source={{ uri: cardImageUri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <View style={styles.photoScrim} />
          </>
        ) : accentColor ? (
          <View style={[styles.accentStripe, { backgroundColor: accentColor }]} />
        ) : null}

        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardBank}>{bankName}</Text>
            <Text style={styles.cardProduct}>{productName}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.currencyWatermark}>{symbol}</Text>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyBadgeText}>{currency}</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  walletCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: CARD_HEIGHT,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.xl,
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
  },
  photoScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  accentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardBank: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  cardProduct: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  currencyWatermark: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    fontSize: 82,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.08)',
  },
  currencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  currencyBadgeText: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
