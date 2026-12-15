import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  Layers,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlexibleModalSheet } from '@/components/FlexibleModalSheet';
import { ModalHeader } from '@/components/ModalHeader';
import { CARD_COLORS, getCardStyle } from '@/constants/cardDesigns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing } from '@/theme/tokens';

export default function AddCardModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addAccount = useFinanceStore((s) => s.addAccount);
  const pendingCardDesign = useFinanceStore((s) => s.pendingCardDesign);
  const setPendingCardDesign = useFinanceStore((s) => s.setPendingCardDesign);

  const [colorTheme, setColorTheme] = useState<string>('graphite');
  const [cardImageUri, setCardImageUri] = useState<string | null>(null);
  const [showColorDropdown, setShowColorDropdown] = useState(false);

  const [bank, setBank] = useState('');
  const [productName, setProductName] = useState('');

  const activeThemeKey = cardImageUri
    ? colorTheme
    : (pendingCardDesign?.colorTheme ?? colorTheme);
  const displayBank = bank.length > 0 ? bank : (pendingCardDesign?.bankName ?? '');
  const displayProduct =
    productName.length > 0 ? productName : (pendingCardDesign?.productName ?? '');

  const activeStyle = getCardStyle(activeThemeKey);
  const currency = 'IDR';
  const currencySymbol = 'Rp';

  const handlePickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission needed',
        'Please allow photo library access to import a card image.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPendingCardDesign(null);
      setCardImageUri(result.assets[0].uri);
      setShowColorDropdown(false);
    }
  };

  const handleConfirm = async () => {
    if (!displayBank.trim()) {
      Alert.alert('Missing bank', 'Please enter a bank or e-wallet name.');
      return;
    }

    await addAccount({
      bankName: displayBank.trim(),
      productName: displayProduct.trim() || 'Everyday card',
      type: 'debit',
      currency,
      initialBalance: 0,
      creditLimit: null,
      dueDay: null,
      statementDay: null,
      colorTheme: activeThemeKey,
      cardImageUri,
    });

    setPendingCardDesign(null);
    router.back();
  };

  return (
    <FlexibleModalSheet
      onClose={() => {
        setPendingCardDesign(null);
        router.back();
      }}
      header={
        <ModalHeader
          title="Add Card"
          onClose={() => {
            setPendingCardDesign(null);
            router.back();
          }}
          onConfirm={handleConfirm}
          canConfirm={displayBank.trim().length > 0}
        />
      }
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Live Card Preview */}
        <View style={[styles.previewCard, { backgroundColor: activeStyle.bg }]}>
          {cardImageUri ? (
            <>
              <Image
                source={{ uri: cardImageUri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <View style={styles.photoScrim} />
            </>
          ) : activeStyle.accent ? (
            <View
              style={[styles.accentStripe, { backgroundColor: activeStyle.accent }]}
            />
          ) : null}

          <View style={styles.previewTop}>
            <View>
              {displayBank.length > 0 && (
                <Text style={styles.previewBank}>{displayBank}</Text>
              )}
              {displayProduct.length > 0 && (
                <Text style={styles.previewProduct}>{displayProduct}</Text>
              )}
            </View>
            {cardImageUri && (
              <Pressable
                onPress={() => setCardImageUri(null)}
                style={styles.removePhotoBtn}
                accessibilityLabel="Remove photo"
              >
                <X size={14} color={Colors.text.primary} />
              </Pressable>
            )}
          </View>

          <View style={styles.emvChip} />

          <View style={styles.previewFooter}>
            <Text style={styles.previewWatermark}>{currencySymbol}</Text>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>{currency}</Text>
            </View>
          </View>
        </View>

        {/* Color Dropdown / Designs / Photo Row */}
        <View style={styles.themeRow}>
          <Pressable
            onPress={() => setShowColorDropdown((prev) => !prev)}
            style={styles.themePill}
          >
            <View style={[styles.themeDot, { backgroundColor: activeStyle.swatch }]} />
            <Text style={styles.themePillText}>{activeStyle.name}</Text>
            <ChevronDown
              size={15}
              color={Colors.text.secondary}
              style={
                showColorDropdown ? { transform: [{ rotate: '180deg' }] } : undefined
              }
            />
          </Pressable>

          <Pressable
            onPress={() => {
              setShowColorDropdown(false);
              router.push('/modals/card-designs');
            }}
            style={styles.themePill}
          >
            <Layers size={16} color={Colors.text.secondary} />
            <Text style={styles.themePillText}>Designs</Text>
          </Pressable>

          <Pressable onPress={handlePickPhoto} style={styles.themePill}>
            <ImageIcon size={16} color={Colors.text.secondary} />
            <Text style={styles.themePillText}>Photo</Text>
          </Pressable>
        </View>

        {/* Inline Color Dropdown List */}
        {showColorDropdown && (
          <View style={styles.colorDropdownCard}>
            {CARD_COLORS.map((item, idx) => {
              const isSelected = !cardImageUri && colorTheme === item.key;
              return (
                <View key={item.key}>
                  {idx > 0 && <View style={styles.rowDivider} />}
                  <Pressable
                    onPress={() => {
                      setPendingCardDesign(null);
                      setColorTheme(item.key);
                      setCardImageUri(null);
                      setShowColorDropdown(false);
                    }}
                    style={({ pressed }) => [
                      styles.colorRow,
                      pressed && styles.colorRowPressed,
                    ]}
                  >
                    <View style={styles.colorRowLeft}>
                      <View
                        style={[styles.colorRowDot, { backgroundColor: item.swatch }]}
                      />
                      <Text style={styles.colorRowText}>{item.name}</Text>
                    </View>
                    {isSelected && <Check size={16} color={Colors.text.primary} />}
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {/* Bank & Product Name Group */}
        <View style={styles.formCard}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Bank</Text>
            <TextInput
              value={displayBank}
              onChangeText={(val) => {
                if (pendingCardDesign) setPendingCardDesign(null);
                setBank(val);
              }}
              placeholder="BCA"
              placeholderTextColor={Colors.text.muted}
              style={styles.textInput}
              textAlign="right"
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Product name</Text>
            <TextInput
              value={displayProduct}
              onChangeText={(val) => {
                if (pendingCardDesign) setPendingCardDesign(null);
                setProductName(val);
              }}
              placeholder="Everyday card"
              placeholderTextColor={Colors.text.muted}
              style={styles.textInput}
              textAlign="right"
            />
          </View>
        </View>
      </ScrollView>
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  previewCard: {
    height: 196,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: Spacing.xl,
    justifyContent: 'space-between',
    overflow: 'hidden',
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
  previewTop: {
    minHeight: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  previewBank: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  previewProduct: {
    color: Colors.text.secondary,
    fontSize: 13,
  },
  removePhotoBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emvChip: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#C5A96F',
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  previewWatermark: {
    position: 'absolute',
    right: 12,
    bottom: 20,
    fontSize: 80,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.08)',
  },
  currencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  currencyBadgeText: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  themeDot: {
    width: 18,
    height: 18,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#52525B',
  },
  themePillText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  colorDropdownCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 13,
  },
  colorRowPressed: {
    backgroundColor: Colors.bg.surfacePressed,
  },
  colorRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorRowDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  colorRowText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 15,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border.subtle,
    marginHorizontal: Spacing.lg,
  },
  inputLabel: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  textInput: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    marginLeft: Spacing.md,
    padding: 0,
  },
});
