import { addMonths, format } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  ArrowRightToLine,
  Calendar,
  Check,
  ChevronDown,
  Repeat,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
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
import { useFinanceStore } from '@/store/useFinanceStore';
import { Colors, Radius, Spacing, TabularNums } from '@/theme/tokens';

const FREQUENCIES = ['Weekly', 'Monthly', 'Yearly'] as const;
const WEEKDAYS = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 7 },
] as const;

const DAYS_IN_MONTH = Array.from({ length: 31 }, (_, i) => i + 1);

export default function AddBillModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addBill = useFinanceStore((s) => s.addBill);

  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');

  const [frequency, setFrequency] = useState<(typeof FREQUENCIES)[number]>('Monthly');
  const [showFrequencyDropdown, setShowFrequencyDropdown] = useState(false);

  const [selectedWeekday, setSelectedWeekday] = useState<number>(1);
  const [dueDay, setDueDay] = useState<number>(5);
  const [showDayCalendar, setShowDayCalendar] = useState(false);

  const nextFiveMonths = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 5 }, (_, i) => {
      const date = addMonths(new Date(base.getFullYear(), base.getMonth(), 1), i + 1);
      return {
        label: format(date, 'MMM yyyy'),
        timestamp: date.getTime(),
      };
    });
  }, []);

  const [startMonthIdx, setStartMonthIdx] = useState(0);
  const [showStartDropdown, setShowStartDropdown] = useState(false);

  const selectedStart = nextFiveMonths[startMonthIdx] ?? nextFiveMonths[0];

  const handleConfirm = async () => {
    const parsedAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!parsedAmount || !title.trim()) {
      Alert.alert('Missing fields', 'Please enter both an amount and bill title.');
      return;
    }

    await addBill({
      title: title.trim(),
      amount: parsedAmount,
      currency: 'IDR',
      frequency: frequency.toLowerCase() as 'weekly' | 'monthly' | 'yearly',
      dueDay: frequency === 'Weekly' ? selectedWeekday : dueDay,
      startDate: frequency === 'Weekly' ? Date.now() : selectedStart.timestamp,
      categoryId: null,
      paymentAccountId: null,
      isAutoDebit: 0,
      platform: null,
      notes: null,
    });

    router.back();
  };

  return (
    <FlexibleModalSheet
      onClose={() => router.back()}
      header={
        <ModalHeader
          title="Add Bill"
          onClose={() => router.back()}
          onConfirm={handleConfirm}
          canConfirm={amount.trim().length > 0 && title.trim().length > 0}
        />
      }
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.amountBlock}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder="0"
            placeholderTextColor={Colors.text.muted}
            keyboardType="numeric"
            style={[styles.amountInput, TabularNums]}
            textAlign="center"
          />
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Electricity bill"
            placeholderTextColor={Colors.text.muted}
            style={styles.titleInput}
            textAlign="center"
          />
        </View>

        {/* Frequency Pill */}
        <Pressable
          onPress={() => setShowFrequencyDropdown(true)}
          style={styles.pillSelector}
        >
          <Repeat size={15} color={Colors.text.secondary} />
          <Text style={styles.pillText}>{frequency}</Text>
          <ChevronDown size={15} color={Colors.text.secondary} />
        </Pressable>

        {frequency === 'Weekly' ? (
          <View style={styles.weekdaysCard}>
            <Text style={styles.weekdaysTitle}>Day of week</Text>
            <View style={styles.weekdaysRow}>
              {WEEKDAYS.map((day) => {
                const isSelected = selectedWeekday === day.value;
                return (
                  <Pressable
                    key={day.value}
                    onPress={() => setSelectedWeekday(day.value)}
                    style={[
                      styles.weekdayChip,
                      isSelected && styles.weekdayChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.weekdayChipText,
                        isSelected && styles.weekdayChipTextSelected,
                      ]}
                    >
                      {day.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <>
            {/* Due Day & Start Month */}
            <View style={styles.pillsRow}>
              <Pressable
                onPress={() => setShowDayCalendar((prev) => !prev)}
                style={styles.pillSelector}
              >
                <Calendar size={15} color={Colors.text.secondary} />
                <Text style={[styles.pillText, TabularNums]}>Day {dueDay}</Text>
                <ChevronDown
                  size={15}
                  color={Colors.text.secondary}
                  style={showDayCalendar ? { transform: [{ rotate: '180deg' }] } : undefined}
                />
              </Pressable>

              <Pressable
                onPress={() => setShowStartDropdown(true)}
                style={styles.pillSelector}
              >
                <ArrowRightToLine size={15} color={Colors.text.secondary} />
                <Text style={styles.pillText}>Starts {selectedStart.label}</Text>
                <ChevronDown size={15} color={Colors.text.secondary} />
              </Pressable>
            </View>

            {/* Inline 1-31 Day Calendar */}
            {showDayCalendar && (
              <View style={styles.dayCalendarCard}>
                <Text style={styles.dayCalendarTitle}>Select due day</Text>
                <View style={styles.daysGrid}>
                  {DAYS_IN_MONTH.map((day) => {
                    const isSelected = dueDay === day;
                    return (
                      <Pressable
                        key={day}
                        onPress={() => {
                          setDueDay(day);
                          setShowDayCalendar(false);
                        }}
                        style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                      >
                        <Text
                          style={[
                            styles.dayCellText,
                            TabularNums,
                            isSelected && styles.dayCellTextSelected,
                          ]}
                        >
                          {day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Frequency Dropdown */}
      <Modal
        visible={showFrequencyDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFrequencyDropdown(false)}
      >
        <Pressable
          style={styles.dropdownBackdrop}
          onPress={() => setShowFrequencyDropdown(false)}
        >
          <View style={styles.dropdownCard}>
            {FREQUENCIES.map((freq, idx) => {
              const isSelected = frequency === freq;
              return (
                <View key={freq}>
                  {idx > 0 && <View style={styles.dropdownDivider} />}
                  <Pressable
                    onPress={() => {
                      setFrequency(freq);
                      setShowFrequencyDropdown(false);
                      if (freq === 'Weekly') {
                        setShowDayCalendar(false);
                      }
                    }}
                    style={({ pressed }) => [
                      styles.dropdownRow,
                      pressed && styles.dropdownRowPressed,
                    ]}
                  >
                    <Text style={styles.dropdownRowText}>{freq}</Text>
                    {isSelected && <Check size={16} color={Colors.text.primary} />}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      {/* Starts Month Dropdown (5 months ahead) */}
      <Modal
        visible={showStartDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStartDropdown(false)}
      >
        <Pressable
          style={styles.dropdownBackdrop}
          onPress={() => setShowStartDropdown(false)}
        >
          <View style={styles.dropdownCard}>
            {nextFiveMonths.map((item, idx) => {
              const isSelected = startMonthIdx === idx;
              return (
                <View key={item.label}>
                  {idx > 0 && <View style={styles.dropdownDivider} />}
                  <Pressable
                    onPress={() => {
                      setStartMonthIdx(idx);
                      setShowStartDropdown(false);
                    }}
                    style={({ pressed }) => [
                      styles.dropdownRow,
                      pressed && styles.dropdownRowPressed,
                    ]}
                  >
                    <Text style={styles.dropdownRowText}>{item.label}</Text>
                    {isSelected && <Check size={16} color={Colors.text.primary} />}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </FlexibleModalSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.lg,
  },
  amountBlock: {
    alignItems: 'center',
    marginTop: Spacing.sm,
    width: '100%',
  },
  amountInput: {
    color: Colors.text.primary,
    fontSize: 54,
    fontWeight: '600',
    minWidth: 120,
    padding: 0,
  },
  titleInput: {
    color: Colors.text.primary,
    fontSize: 19,
    marginTop: Spacing.md,
    width: '85%',
    paddingVertical: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  pillSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg.surfaceElevated,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pillText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  weekdaysCard: {
    width: '100%',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  weekdaysTitle: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  weekdayChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surfaceElevated,
    alignItems: 'center',
  },
  weekdayChipSelected: {
    backgroundColor: '#FFFFFF',
  },
  weekdayChipText: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  weekdayChipTextSelected: {
    color: '#000000',
  },
  dayCalendarCard: {
    width: '100%',
    backgroundColor: Colors.bg.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  dayCalendarTitle: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  dayCellSelected: {
    backgroundColor: '#FFFFFF',
  },
  dayCellText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  dayCellTextSelected: {
    color: '#000000',
    fontWeight: '700',
  },
  dropdownBackdrop: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  dropdownCard: {
    width: 220,
    backgroundColor: '#1C1C1E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2E2E32',
    overflow: 'hidden',
  },
  dropdownDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2E2E32',
    marginHorizontal: 14,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  dropdownRowPressed: {
    backgroundColor: '#2A2A2E',
  },
  dropdownRowText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
