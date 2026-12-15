import { useRouter } from 'expo-router';
import {
  ArrowUpDown,
  CalendarClock,
  CalendarPlus,
  CreditCard,
  LayoutGrid,
  Plus,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/theme/tokens';

export type ActiveTab = 'wallet' | 'spending' | 'bills';

interface FloatingDockProps {
  activeTab: ActiveTab;
}

const NAV_ITEMS: {
  key: ActiveTab;
  label: string;
  route: '/' | '/spending' | '/bills';
  Icon: typeof CreditCard;
}[] = [
  { key: 'bills', label: 'Bills', route: '/bills', Icon: CalendarClock },
  { key: 'spending', label: 'Spending', route: '/spending', Icon: ShoppingCart },
  { key: 'wallet', label: 'Wallet', route: '/', Icon: CreditCard },
];

export function FloatingDock({ activeTab }: FloatingDockProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [menuMode, setMenuMode] = useState<'none' | 'nav' | 'add' | 'more'>('none');

  const activeNav = NAV_ITEMS.find((item) => item.key === activeTab) ?? NAV_ITEMS[2];
  const ActiveIcon = activeNav.Icon;

  const bottomPadding = Math.max(insets.bottom, 16) + 8;

  const closeMenu = () => setMenuMode('none');

  const handleNavigate = (route: '/' | '/spending' | '/bills') => {
    closeMenu();
    router.replace(route);
  };

  const handleQuickAdd = (action: 'transaction' | 'card' | 'bill') => {
    closeMenu();
    switch (action) {
      case 'transaction':
        router.push('/modals/add-transaction');
        break;
      case 'card':
        router.push('/modals/add-card');
        break;
      case 'bill':
        router.push('/modals/add-bill');
        break;
    }
  };

  return (
    <>
      <Modal
        visible={menuMode !== 'none'}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.backdrop} onPress={closeMenu}>
          <View style={[styles.overlayContent, { paddingBottom: bottomPadding + 84 }]}>
            {menuMode === 'nav' && (
              <View style={styles.speedDialList}>
                {NAV_ITEMS.map(({ key, label, route, Icon }) => {
                  const isCurrent = key === activeTab;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => handleNavigate(route)}
                      style={styles.speedDialRow}
                    >
                      <View
                        style={[
                          styles.speedDialIconCircle,
                          isCurrent && styles.speedDialIconCircleActive,
                        ]}
                      >
                        <Icon
                          size={20}
                          color={isCurrent ? '#000000' : Colors.text.primary}
                          strokeWidth={2}
                        />
                      </View>
                      <View style={styles.speedDialLabelPill}>
                        <Text style={styles.speedDialLabelText}>{label}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {menuMode === 'more' && (
              <View style={styles.rightSpeedDialList}>
                <Pressable
                  onPress={() => {
                    closeMenu();
                    Alert.alert('Settings', 'Settings screen will be added next.');
                  }}
                  style={styles.speedDialRow}
                >
                  <View style={styles.speedDialLabelPill}>
                    <Text style={styles.speedDialLabelText}>Settings</Text>
                  </View>
                  <View style={styles.speedDialIconCircle}>
                    <Settings size={20} color={Colors.text.primary} strokeWidth={2} />
                  </View>
                </Pressable>
              </View>
            )}

            {menuMode === 'add' && (
              <View style={styles.quickAddCard}>
                <QuickAddRow
                  Icon={ArrowUpDown}
                  label="Add Transaction"
                  onPress={() => handleQuickAdd('transaction')}
                />
                <View style={styles.divider} />
                <QuickAddRow
                  Icon={CreditCard}
                  label="Add Card"
                  onPress={() => handleQuickAdd('card')}
                />
                <View style={styles.divider} />
                <QuickAddRow
                  Icon={CalendarPlus}
                  label="Add Bill"
                  onPress={() => handleQuickAdd('bill')}
                />
              </View>
            )}
          </View>
        </Pressable>
      </Modal>

      <View style={[styles.dockContainer, { paddingBottom: bottomPadding }]} pointerEvents="box-none">
        <View style={styles.dockRow}>
          <Pressable
            onPress={() => setMenuMode((prev) => (prev === 'nav' ? 'none' : 'nav'))}
            style={({ pressed }) => [styles.sideBtn, pressed && styles.btnPressed]}
            accessibilityLabel="Switch page"
          >
            {menuMode === 'nav' ? (
              <X size={22} color={Colors.text.primary} strokeWidth={2.2} />
            ) : (
              <ActiveIcon size={22} color={Colors.text.primary} strokeWidth={2} />
            )}
          </Pressable>

          <Pressable
            onPress={() => setMenuMode((prev) => (prev === 'add' ? 'none' : 'add'))}
            style={({ pressed }) => [styles.centerBtn, pressed && styles.btnPressed]}
            accessibilityLabel="Quick add"
          >
            <Plus size={26} color={Colors.text.primary} strokeWidth={2} />
          </Pressable>

          <Pressable
            onPress={() => setMenuMode((prev) => (prev === 'more' ? 'none' : 'more'))}
            style={({ pressed }) => [styles.sideBtn, pressed && styles.btnPressed]}
            accessibilityLabel="More options"
          >
            {menuMode === 'more' ? (
              <X size={22} color={Colors.text.primary} strokeWidth={2.2} />
            ) : (
              <LayoutGrid size={21} color={Colors.text.primary} strokeWidth={2} />
            )}
          </Pressable>
        </View>
      </View>
    </>
  );
}

function QuickAddRow({
  Icon,
  label,
  onPress,
}: {
  Icon: typeof ArrowUpDown;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.quickAddRow, pressed && styles.quickAddRowPressed]}
    >
      <View style={styles.quickAddLeft}>
        <Icon size={20} color={Colors.text.primary} strokeWidth={1.8} />
        <Text style={styles.quickAddLabel}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dockContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    zIndex: 30,
  },
  dockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sideBtn: {
    width: 58,
    height: 58,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    borderWidth: 1,
    borderColor: '#2E2E33',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  centerBtn: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    borderWidth: 1,
    borderColor: '#323238',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 10,
  },
  btnPressed: {
    backgroundColor: Colors.bg.surfacePressed,
    transform: [{ scale: 0.96 }],
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  overlayContent: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  speedDialList: {
    alignSelf: 'flex-start',
    marginLeft: 54,
    gap: Spacing.md,
  },
  rightSpeedDialList: {
    alignSelf: 'flex-end',
    marginRight: 54,
    alignItems: 'flex-end',
    gap: Spacing.md,
  },
  speedDialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  speedDialIconCircle: {
    width: 50,
    height: 50,
    borderRadius: Radius.pill,
    backgroundColor: '#262629',
    borderWidth: 1,
    borderColor: '#35353A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedDialIconCircleActive: {
    backgroundColor: '#FFFFFF',
  },
  speedDialLabelPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: '#222225',
    borderWidth: 1,
    borderColor: '#323236',
  },
  speedDialLabelText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  quickAddCard: {
    width: '78%',
    maxWidth: 300,
    backgroundColor: '#1C1C1E',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#2E2E32',
    overflow: 'hidden',
    paddingVertical: 4,
  },
  quickAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  quickAddRowPressed: {
    backgroundColor: '#2A2A2D',
  },
  quickAddLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  quickAddLabel: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2E2E32',
    marginHorizontal: 16,
  },
});
