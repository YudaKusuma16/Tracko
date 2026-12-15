import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingDock } from '@/components/FloatingDock';
import {
  CARD_HEIGHT,
  InteractiveWalletCard,
  SLOT_STEP,
} from '@/components/InteractiveWalletCard';
import { WavyBackground } from '@/components/WavyBackground';
import { getCardStyle } from '@/constants/cardDesigns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Spacing } from '@/theme/tokens';
import { getCurrencySymbol } from '@/utils/finance';

export default function WalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const accounts = useFinanceStore((s) => s.accounts);
  const reorderAccounts = useFinanceStore((s) => s.reorderAccounts);

  const positions = useSharedValue<Record<string, number>>({});
  const activeCardId = useSharedValue<string | null>(null);

  useEffect(() => {
    const next: Record<string, number> = {};
    accounts.forEach((acc, idx) => {
      next[acc.id] = idx;
    });
    positions.set(next);
  }, [accounts, positions]);

  const handleReorder = useCallback(
    (orderedIds: string[]) => {
      reorderAccounts(orderedIds);
    },
    [reorderAccounts]
  );

  const deckHeight =
    accounts.length > 0 ? CARD_HEIGHT + (accounts.length - 1) * SLOT_STEP : 0;

  return (
    <View style={styles.root}>
      <WavyBackground />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Wallets</Text>
        </View>

        {/* Stacked Interactive Drag-and-Drop Card Deck */}
        <View style={[styles.deckContainer, { height: deckHeight }]}>
          {accounts.map((card, index) => {
            const cardStyle = getCardStyle(card.colorTheme);
            return (
              <InteractiveWalletCard
                key={card.id}
                id={card.id}
                bankName={card.bankName}
                productName={card.productName}
                currency={card.currency}
                symbol={getCurrencySymbol(card.currency)}
                backgroundColor={cardStyle.bg}
                accentColor={cardStyle.accent}
                cardImageUri={card.cardImageUri}
                totalCards={accounts.length}
                initialSlot={index}
                positions={positions}
                activeCardId={activeCardId}
                onPress={() =>
                  router.push({ pathname: '/modals/card-detail', params: { id: card.id } })
                }
                onReorder={handleReorder}
              />
            );
          })}
        </View>
      </ScrollView>

      <FloatingDock activeTab="wallet" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg.canvas,
  },
  scrollView: {
    overflow: 'visible',
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  pageTitle: {
    color: Colors.text.primary,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  deckContainer: {
    marginTop: Spacing.xs,
    position: 'relative',
    overflow: 'visible',
  },
});
