import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { INDONESIAN_CARD_DESIGNS } from '@/constants/cardDesigns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing } from '@/theme/tokens';

export default function CardDesignsModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setPendingCardDesign = useFinanceStore((s) => s.setPendingCardDesign);

  const handleSelect = (design: (typeof INDONESIAN_CARD_DESIGNS)[number]) => {
    setPendingCardDesign({
      colorTheme: design.key,
      bankName: design.bankName,
      productName: design.productName,
    });
    router.back();
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Indonesian Cards</Text>
            <Text style={styles.headerSub}>Choose a bank or e-wallet design</Text>
          </View>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
            accessibilityLabel="Close"
          >
            <X size={20} color={Colors.text.primary} strokeWidth={2.2} />
          </Pressable>
        </View>
      }
    >
      <ScrollView
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {INDONESIAN_CARD_DESIGNS.map((design) => (
          <Pressable
            key={design.key}
            onPress={() => handleSelect(design)}
            style={({ pressed }) => [
              styles.cardItem,
              { backgroundColor: design.bg },
              pressed && styles.cardItemPressed,
            ]}
          >
            <View style={[styles.accentStripe, { backgroundColor: design.accent }]} />

            <View style={styles.cardTop}>
              <Text style={styles.cardBank} numberOfLines={1}>
                {design.bankName}
              </Text>
              <Text style={styles.cardProduct} numberOfLines={1}>
                {design.productName}
              </Text>
            </View>

            <View style={styles.cardBottom}>
              <View style={styles.miniChip} />
              <View style={styles.networkBadge}>
                <Text style={styles.networkText}>{design.network}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  headerSub: {
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  grid: {
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  cardItem: {
    width: '48%',
    height: 118,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 14,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  cardItemPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  accentStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  cardTop: {
    marginTop: 2,
  },
  cardBank: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  cardProduct: {
    color: Colors.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniChip: {
    width: 24,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#C5A96F',
  },
  networkBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  networkText: {
    color: Colors.text.primary,
    fontSize: 10,
    fontWeight: '700',
  },
});
