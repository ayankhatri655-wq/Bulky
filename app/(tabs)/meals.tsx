import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHevy } from '../../src/context/HevyContext';
import { FOOD_CATEGORY_LABELS, MEAL_SECTIONS } from '../../src/data/foods';
import { FoodCategory, FoodItem, MealType } from '../../src/types/hevy';

function toLocalDateKey(dt: Date): string {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

export default function MealsScreen() {
  const {
    theme,
    settings,
    foods,
    mealEntries,
    waterByDate,
    workouts,
    dailySteps,
    updateSettings,
    addMealEntry,
    removeMealEntry,
    addCustomFood,
    addWaterGlass,
  } = useHevy();

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const dateKey = toLocalDateKey(selectedDate);
  const isToday = dateKey === toLocalDateKey(new Date());

  // Food picker modal state
  const [pickerMeal, setPickerMeal] = useState<MealType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servingsText, setServingsText] = useState('1');

  // Custom food modal state
  const [customOpen, setCustomOpen] = useState(false);
  const [cfName, setCfName] = useState('');
  const [cfCategory, setCfCategory] = useState<FoodCategory>('indian');
  const [cfServing, setCfServing] = useState('1 serving (100g)');
  const [cfCalories, setCfCalories] = useState('');
  const [cfProtein, setCfProtein] = useState('');
  const [cfCarbs, setCfCarbs] = useState('');
  const [cfFat, setCfFat] = useState('');

  // Calorie & macro goals modal state
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [goalCalDraft, setGoalCalDraft] = useState(String(settings.dailyCalorieGoal ?? 2200));
  const [goalProDraft, setGoalProDraft] = useState(String(settings.dailyProteinGoal ?? 150));
  const [goalCarbDraft, setGoalCarbDraft] = useState(String(settings.dailyCarbsGoal ?? 240));
  const [goalFatDraft, setGoalFatDraft] = useState(String(settings.dailyFatGoal ?? 70));

  const calorieGoal = settings.dailyCalorieGoal ?? 2200;
  const proteinGoal = settings.dailyProteinGoal ?? 150;
  const carbsGoal = settings.dailyCarbsGoal ?? 240;
  const fatGoal = settings.dailyFatGoal ?? 70;

  const dayEntries = useMemo(
    () => mealEntries.filter((e) => e.dateKey === dateKey),
    [mealEntries, dateKey]
  );

  const totals = useMemo(() => {
    return dayEntries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein,
        carbs: acc.carbs + e.carbs,
        fat: acc.fat + e.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [dayEntries]);

  const burnedKcal = useMemo(() => {
    const dayWorkouts = workouts.filter((w) => toLocalDateKey(new Date(w.startedAt)) === dateKey);
    const workoutMin = dayWorkouts.reduce((acc, w) => acc + w.durationSeconds / 60, 0);
    const steps = dailySteps[dateKey] ?? 0;
    return Math.round(steps * 0.04 + workoutMin * 6);
  }, [workouts, dailySteps, dateKey]);

  const waterGlasses = waterByDate[dateKey] ?? 0;

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return foods.filter((f) => {
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.servingLabel.toLowerCase().includes(q);
    });
  }, [foods, searchQuery, categoryFilter]);

  const shiftDate = (deltaDays: number) => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + deltaDays);
      return next;
    });
  };

  const handleLogFood = () => {
    if (!pickerMeal || !selectedFood) return;
    const mult = Math.max(0.1, parseFloat(servingsText) || 1);
    addMealEntry({
      dateKey,
      mealType: pickerMeal,
      foodId: selectedFood.id,
      foodName: selectedFood.name,
      servingLabel: selectedFood.servingLabel,
      servings: Math.round(mult * 100) / 100,
      calories: Math.round(selectedFood.calories * mult),
      protein: Math.round(selectedFood.protein * mult * 10) / 10,
      carbs: Math.round(selectedFood.carbs * mult * 10) / 10,
      fat: Math.round(selectedFood.fat * mult * 10) / 10,
    });
    setSelectedFood(null);
    setServingsText('1');
    setPickerMeal(null);
  };

  const handleSaveCustomFood = () => {
    const name = cfName.trim();
    const cal = parseFloat(cfCalories);
    if (!name || Number.isNaN(cal)) return;
    const created = addCustomFood({
      name,
      category: cfCategory,
      servingLabel: cfServing.trim() || '1 serving',
      servingGrams: 100,
      calories: Math.max(0, Math.round(cal)),
      protein: Math.max(0, parseFloat(cfProtein) || 0),
      carbs: Math.max(0, parseFloat(cfCarbs) || 0),
      fat: Math.max(0, parseFloat(cfFat) || 0),
    });
    setCustomOpen(false);
    setCfName('');
    setCfCalories('');
    setCfProtein('');
    setCfCarbs('');
    setCfFat('');
    setSelectedFood(created);
    setServingsText('1');
  };

  const handleSaveGoals = () => {
    updateSettings({
      dailyCalorieGoal: Math.max(800, Math.round(parseFloat(goalCalDraft) || 2200)),
      dailyProteinGoal: Math.max(20, Math.round(parseFloat(goalProDraft) || 150)),
      dailyCarbsGoal: Math.max(20, Math.round(parseFloat(goalCarbDraft) || 240)),
      dailyFatGoal: Math.max(10, Math.round(parseFloat(goalFatDraft) || 70)),
    });
    setGoalsOpen(false);
  };

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, calorieGoal)) * 100));
  const remainingKcal = calorieGoal - totals.calories;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Date Navigation */}
      <View style={[styles.dateBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable onPress={() => shiftDate(-1)} hitSlop={10} style={styles.dateArrow}>
          <Ionicons name="chevron-back" size={20} color={theme.text} />
        </Pressable>
        <Pressable onPress={() => setSelectedDate(new Date())} style={styles.dateCenter}>
          <Text style={[styles.dateTitle, { color: theme.text }]}>
            {isToday
              ? 'Today'
              : selectedDate.toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 11 }}>{dateKey}</Text>
        </Pressable>
        <Pressable onPress={() => shiftDate(1)} hitSlop={10} style={styles.dateArrow}>
          <Ionicons name="chevron-forward" size={20} color={theme.text} />
        </Pressable>
      </View>

      {/* Calorie & Macro Summary */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Calories & Macros</Text>
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>
              {remainingKcal >= 0
                ? `${remainingKcal.toLocaleString()} kcal remaining`
                : `${Math.abs(remainingKcal).toLocaleString()} kcal over goal`}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              setGoalCalDraft(String(calorieGoal));
              setGoalProDraft(String(proteinGoal));
              setGoalCarbDraft(String(carbsGoal));
              setGoalFatDraft(String(fatGoal));
              setGoalsOpen(true);
            }}
            style={[styles.goalEditBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Ionicons name="options-outline" size={14} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Goals</Text>
          </Pressable>
        </View>

        <View style={styles.calNumbersRow}>
          <View style={styles.calStat}>
            <Text style={[styles.calBig, { color: theme.primary }]}>
              {totals.calories.toLocaleString()}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11 }}>Eaten</Text>
          </View>
          <View style={styles.calStat}>
            <Text style={[styles.calBig, { color: theme.text }]}>
              {calorieGoal.toLocaleString()}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11 }}>Goal</Text>
          </View>
          <View style={styles.calStat}>
            <Text style={[styles.calBig, { color: '#10B981' }]}>
              {burnedKcal.toLocaleString()}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11 }}>Burned</Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceHighlight }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${calPct}%`,
                backgroundColor: remainingKcal < 0 ? theme.danger : theme.primary,
              },
            ]}
          />
        </View>

        {/* Macros */}
        <View style={styles.macrosRow}>
          {[
            { label: 'Protein', val: totals.protein, goal: proteinGoal, color: '#3B82F6' },
            { label: 'Carbs', val: totals.carbs, goal: carbsGoal, color: '#F59E0B' },
            { label: 'Fat', val: totals.fat, goal: fatGoal, color: '#EC4899' },
          ].map((m) => {
            const pct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
            return (
              <View key={m.label} style={styles.macroCol}>
                <View style={styles.macroLabelRow}>
                  <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: '700' }}>
                    {m.label}
                  </Text>
                  <Text style={{ color: theme.text, fontSize: 11, fontWeight: '700' }}>
                    {Math.round(m.val)}/{m.goal}g
                  </Text>
                </View>
                <View style={[styles.macroTrack, { backgroundColor: theme.surfaceHighlight }]}>
                  <View style={[styles.macroFill, { width: `${pct}%`, backgroundColor: m.color }]} />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Water Intake */}
      <View style={[styles.waterCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={[styles.waterIcon, { backgroundColor: 'rgba(6, 182, 212, 0.16)' }]}>
            <Ionicons name="water" size={20} color="#06B6D4" />
          </View>
          <View>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>Water Intake</Text>
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>
              {waterGlasses} glasses ({(waterGlasses * 0.25).toFixed(2)} L)
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            onPress={() => addWaterGlass(dateKey, -1)}
            style={[styles.waterBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Ionicons name="remove" size={16} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => addWaterGlass(dateKey, 1)}
            style={[styles.waterBtn, { backgroundColor: '#06B6D4' }]}
          >
            <Ionicons name="add" size={16} color="#FFF" />
          </Pressable>
        </View>
      </View>

      {/* Meal Sections */}
      {MEAL_SECTIONS.map((sec) => {
        const items = dayEntries.filter((e) => e.mealType === sec.key);
        const mealKcal = items.reduce((acc, e) => acc + e.calories, 0);
        return (
          <View
            key={sec.key}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.mealHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name={sec.icon as any} size={18} color={theme.primary} />
                <Text style={[styles.mealTitle, { color: theme.text }]}>{sec.label}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>
                  {mealKcal} kcal
                </Text>
                <Pressable
                  onPress={() => {
                    setPickerMeal(sec.key);
                    setSelectedFood(null);
                    setSearchQuery('');
                  }}
                  style={[styles.addFoodBtn, { backgroundColor: theme.primarySoft }]}
                >
                  <Ionicons name="add" size={15} color={theme.primary} />
                  <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>Add</Text>
                </Pressable>
              </View>
            </View>

            {items.length === 0 ? (
              <Text style={{ color: theme.textMuted, fontSize: 12, paddingTop: 4 }}>
                No foods logged for {sec.label.toLowerCase()} yet.
              </Text>
            ) : (
              <View style={{ gap: 8, marginTop: 8 }}>
                {items.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.entryRow,
                      { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
                    ]}
                  >
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                        {item.foodName}
                      </Text>
                      <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>
                        {item.servings}× {item.servingLabel} · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                      </Text>
                    </View>
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13, marginRight: 8 }}>
                      {item.calories} kcal
                    </Text>
                    <Pressable onPress={() => removeMealEntry(item.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={17} color={theme.textMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      })}

      {/* Food Database Picker Modal */}
      <Modal
        visible={pickerMeal !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerMeal(null)}
      >
        <SafeAreaProvider>
          <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Pressable onPress={() => setPickerMeal(null)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Add to {MEAL_SECTIONS.find((m) => m.key === pickerMeal)?.label ?? 'Meal'}
              </Text>
              <Pressable onPress={() => setCustomOpen(true)} hitSlop={10}>
                <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>+ Custom</Text>
              </Pressable>
            </View>

            <View style={styles.searchWrap}>
              <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Ionicons name="search" size={17} color={theme.textMuted} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder={`Search ${foods.length} foods (e.g. Roti, Paneer, Chicken, Oats)...`}
                  placeholderTextColor={theme.textMuted}
                  style={[styles.searchInput, { color: theme.text }]}
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={17} color={theme.textMuted} />
                  </Pressable>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingVertical: 8 }}
              >
                <Pressable
                  onPress={() => setCategoryFilter('all')}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: categoryFilter === 'all' ? theme.primary : theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: categoryFilter === 'all' ? '#FFF' : theme.textSecondary,
                      fontWeight: '700',
                      fontSize: 12,
                    }}
                  >
                    All ({foods.length})
                  </Text>
                </Pressable>
                {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setCategoryFilter(cat)}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: active ? theme.primary : theme.surface,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#FFF' : theme.textSecondary,
                          fontWeight: '700',
                          fontSize: 12,
                        }}
                      >
                        {FOOD_CATEGORY_LABELS[cat]}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {selectedFood && (
              <View
                style={[
                  styles.selectedFoodBox,
                  { backgroundColor: theme.surface, borderColor: theme.primary },
                ]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>
                      {selectedFood.name}
                    </Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                      {selectedFood.servingLabel} · {selectedFood.calories} kcal/serving
                    </Text>
                  </View>
                  <Pressable onPress={() => setSelectedFood(null)}>
                    <Ionicons name="close" size={18} color={theme.textMuted} />
                  </Pressable>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  {['0.5', '1', '1.5', '2'].map((preset) => (
                    <Pressable
                      key={preset}
                      onPress={() => setServingsText(preset)}
                      style={[
                        styles.servPreset,
                        {
                          backgroundColor:
                            servingsText === preset ? theme.primary : theme.surfaceElevated,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: servingsText === preset ? '#FFF' : theme.text,
                          fontWeight: '700',
                          fontSize: 12,
                        }}
                      >
                        {preset}×
                      </Text>
                    </Pressable>
                  ))}
                  <TextInput
                    value={servingsText}
                    onChangeText={setServingsText}
                    keyboardType="decimal-pad"
                    style={[
                      styles.servInput,
                      {
                        color: theme.text,
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.border,
                      },
                    ]}
                  />
                  <Pressable
                    onPress={handleLogFood}
                    style={[styles.logFoodBtn, { backgroundColor: theme.primary }]}
                  >
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>
                      Log {Math.round(selectedFood.calories * (parseFloat(servingsText) || 1))} kcal
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            <View style={{ flex: 1 }}>
              <FlashList
                data={filteredFoods}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24 }}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setSelectedFood(item);
                      setServingsText('1');
                    }}
                    style={[
                      styles.foodRow,
                      {
                        backgroundColor: theme.surface,
                        borderColor:
                          selectedFood?.id === item.id ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>
                        {item.name}
                      </Text>
                      <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>
                        {item.servingLabel} · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                      </Text>
                    </View>
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>
                      {item.calories} kcal
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>

      {/* Create Custom Food Modal */}
      <Modal
        visible={customOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomOpen(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={[styles.dialogCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.dialogTitle, { color: theme.text }]}>Create Custom Food</Text>
            <TextInput
              value={cfName}
              onChangeText={setCfName}
              placeholder="Food name (e.g. Homemade Shake)"
              placeholderTextColor={theme.textMuted}
              style={[styles.dialogInput, { color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            />
            <TextInput
              value={cfServing}
              onChangeText={setCfServing}
              placeholder="Serving size (e.g. 1 glass / 100g)"
              placeholderTextColor={theme.textMuted}
              style={[styles.dialogInput, { color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={cfCalories}
                onChangeText={setCfCalories}
                keyboardType="numeric"
                placeholder="Calories *"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
              <TextInput
                value={cfProtein}
                onChangeText={setCfProtein}
                keyboardType="decimal-pad"
                placeholder="Protein (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={cfCarbs}
                onChangeText={setCfCarbs}
                keyboardType="decimal-pad"
                placeholder="Carbs (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
              <TextInput
                value={cfFat}
                onChangeText={setCfFat}
                keyboardType="decimal-pad"
                placeholder="Fat (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCfCategory(cat)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: cfCategory === cat ? theme.primary : theme.surfaceElevated,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: cfCategory === cat ? '#FFF' : theme.textSecondary, fontSize: 11, fontWeight: '700' }}>
                    {FOOD_CATEGORY_LABELS[cat]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.dialogBtnRow}>
              <Pressable
                onPress={() => setCustomOpen(false)}
                style={[styles.dialogBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={{ color: theme.text, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveCustomFood}
                style={[styles.dialogBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700' }}>Save Food</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Calorie & Macro Goals Modal */}
      <Modal
        visible={goalsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGoalsOpen(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={[styles.dialogCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.dialogTitle, { color: theme.text }]}>Daily Nutrition Goals</Text>
            <TextInput
              value={goalCalDraft}
              onChangeText={setGoalCalDraft}
              keyboardType="numeric"
              placeholder="Daily Calories (kcal)"
              placeholderTextColor={theme.textMuted}
              style={[styles.dialogInput, { color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={goalProDraft}
                onChangeText={setGoalProDraft}
                keyboardType="numeric"
                placeholder="Protein (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
              <TextInput
                value={goalCarbDraft}
                onChangeText={setGoalCarbDraft}
                keyboardType="numeric"
                placeholder="Carbs (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
              <TextInput
                value={goalFatDraft}
                onChangeText={setGoalFatDraft}
                keyboardType="numeric"
                placeholder="Fat (g)"
                placeholderTextColor={theme.textMuted}
                style={[styles.dialogInput, { flex: 1, color: theme.text, backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}
              />
            </View>
            <View style={styles.dialogBtnRow}>
              <Pressable
                onPress={() => setGoalsOpen(false)}
                style={[styles.dialogBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={{ color: theme.text, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveGoals}
                style={[styles.dialogBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700' }}>Save Goals</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 14, gap: 12, paddingBottom: 32 },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dateArrow: { padding: 6 },
  dateCenter: { alignItems: 'center' },
  dateTitle: { fontSize: 15, fontWeight: '800' },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  goalEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  calNumbersRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  calStat: { alignItems: 'center', flex: 1 },
  calBig: { fontSize: 20, fontWeight: '800' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  macrosRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  macroCol: { flex: 1, gap: 4 },
  macroLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  macroTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  macroFill: { height: '100%', borderRadius: 3 },
  waterCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  waterIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  waterBtn: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealTitle: { fontSize: 15, fontWeight: '800' },
  addFoodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontSize: 16, fontWeight: '800' },
  searchWrap: { paddingHorizontal: 14, paddingTop: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 14 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  selectedFoodBox: {
    marginHorizontal: 14,
    marginBottom: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  servPreset: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  servInput: {
    width: 52,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 13,
  },
  logFoodBtn: { flex: 1, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  dialogOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  dialogCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  dialogTitle: { fontSize: 16, fontWeight: '800' },
  dialogInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  dialogBtnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  dialogBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
});
