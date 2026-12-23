const { withAndroidManifest, withDangerousMod, withMainApplication } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const WIDGETS = [
  { className: 'BulkyDailyActivityWidgetProvider', label: 'Bulky · Daily Activity', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'daily_activity' },
  { className: 'BulkyQuickStartWidgetProvider', label: 'Bulky · Quick Start Workout', minW: '40dp', minH: '40dp', targetW: 2, targetH: 1, type: 'quick_start' },
  { className: 'BulkyWorkoutTimerWidgetProvider', label: 'Bulky · Workout Timer', minW: '40dp', minH: '40dp', targetW: 2, targetH: 1, type: 'workout_timer' },
  { className: 'BulkyStreakWidgetProvider', label: 'Bulky · Workout Streak', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'streak' },
  { className: 'BulkySetTrackerWidgetProvider', label: 'Bulky · Set Tracker', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'set_tracker' },
  { className: 'BulkyWeeklyGoalWidgetProvider', label: 'Bulky · Weekly Statistics', minW: '40dp', minH: '40dp', targetW: 4, targetH: 2, type: 'weekly_goal' },
  { className: 'BulkyMuscleRecoveryWidgetProvider', label: 'Bulky · Muscle Recovery', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'muscle_recovery' },
  { className: 'BulkyPersonalRecordsWidgetProvider', label: 'Bulky · Personal Records', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'prs' },
  { className: 'BulkyWeightTrackerWidgetProvider', label: 'Bulky · Weight Tracker', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'weight' },
  { className: 'BulkyWorkoutScheduleWidgetProvider', label: 'Bulky · Workout Schedule', minW: '40dp', minH: '40dp', targetW: 4, targetH: 2, type: 'workout_schedule' },
  { className: 'BulkyTrainingVolumeWidgetProvider', label: 'Bulky · Training Volume', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'volume' },
  { className: 'BulkyLastWorkoutWidgetProvider', label: 'Bulky · Last Workout', minW: '40dp', minH: '40dp', targetW: 2, targetH: 2, type: 'last_workout' },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function getPackageName(config) {
  return config?.android?.package || 'com.ayankhatri.bulky';
}

const withBulkyWidgets = (config) => {
  const pkg = getPackageName(config);
  const pkgPath = pkg.replace(/\./g, '/');

  // 1. Register receivers in AndroidManifest.xml
  config = withAndroidManifest(config, (mod) => {
    const app = mod.modResults.manifest.application?.[0];
    if (!app) return mod;
    app.receiver = app.receiver || [];

    for (const w of WIDGETS) {
      const receiverName = `${pkg}.widgets.${w.className}`;
      const exists = app.receiver.some((r) => r.$?.['android:name'] === receiverName);
      if (!exists) {
        app.receiver.push({
          $: {
            'android:name': receiverName,
            'android:exported': 'true',
            'android:label': w.label,
          },
          'intent-filter': [
            {
              action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }],
            },
          ],
          'meta-data': [
            {
              $: {
                'android:name': 'android.appwidget.provider',
                'android:resource': `@xml/widget_info_${w.type}`,
              },
            },
          ],
        });
      }
    }
    return mod;
  });

  // 2. Register BulkyWidgetPackage in MainApplication.kt
  config = withMainApplication(config, (mod) => {
    let contents = mod.modResults.contents;
    const importLine = `import ${pkg}.widgets.BulkyWidgetPackage`;
    if (!contents.includes(importLine)) {
      contents = contents.replace(
        'import com.facebook.react.ReactApplication',
        `import com.facebook.react.ReactApplication\n${importLine}`
      );
    }
    if (!contents.includes('BulkyWidgetPackage()')) {
      contents = contents.replace(
        'PackageList(this).packages.apply {',
        'PackageList(this).packages.apply {\n              add(BulkyWidgetPackage())'
      );
    }
    mod.modResults.contents = contents;
    return mod;
  });

  // 3. Write Kotlin files + XML layouts & widget info files
  config = withDangerousMod(config, [
    'android',
    async (mod) => {
      const projectRoot = mod.modRequest.platformProjectRoot;
      const javaDir = path.join(projectRoot, 'app', 'src', 'main', 'java', pkgPath, 'widgets');
      const resDir = path.join(projectRoot, 'app', 'src', 'main', 'res');
      const layoutDir = path.join(resDir, 'layout');
      const xmlDir = path.join(resDir, 'xml');
      const drawableDir = path.join(resDir, 'drawable');

      ensureDir(javaDir);
      ensureDir(layoutDir);
      ensureDir(xmlDir);
      ensureDir(drawableDir);

      fs.writeFileSync(
        path.join(drawableDir, 'widget_bg_dark.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#14171D" />
    <stroke android:width="1dp" android:color="#252A34" />
    <corners android:radius="18dp" />
</shape>`
      );

      fs.writeFileSync(
        path.join(drawableDir, 'widget_bg_light.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#FFFFFF" />
    <stroke android:width="1dp" android:color="#E5E7EB" />
    <corners android:radius="18dp" />
</shape>`
      );

      fs.writeFileSync(
        path.join(layoutDir, 'widget_bulky_card.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_dark"
    android:orientation="vertical"
    android:padding="12dp"
    android:gravity="center_vertical">

    <TextView
        android:id="@+id/widget_badge"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="BULKY"
        android:textColor="#1677FF"
        android:textSize="10sp"
        android:textStyle="bold"
        android:letterSpacing="0.08" />

    <TextView
        android:id="@+id/widget_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="3dp"
        android:text="Daily Activity"
        android:textColor="#9BA3B0"
        android:textSize="12sp"
        android:textStyle="bold"
        android:maxLines="1"
        android:ellipsize="end" />

    <TextView
        android:id="@+id/widget_value"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:text="0"
        android:textColor="#F5F7FA"
        android:textSize="20sp"
        android:textStyle="bold"
        android:maxLines="1"
        android:ellipsize="end" />

    <TextView
        android:id="@+id/widget_subtitle"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="3dp"
        android:text="Tap to open Bulky"
        android:textColor="#6E6E73"
        android:textSize="11sp"
        android:maxLines="2"
        android:ellipsize="end" />

    <LinearLayout
        android:id="@+id/widget_stats_row1"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:orientation="horizontal"
        android:visibility="gone">

        <TextView
            android:id="@+id/widget_stat1"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text=""
            android:textColor="#9BA3B0"
            android:textSize="11sp"
            android:textStyle="bold"
            android:maxLines="1"
            android:ellipsize="end" />

        <TextView
            android:id="@+id/widget_stat2"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text=""
            android:textColor="#9BA3B0"
            android:textSize="11sp"
            android:textStyle="bold"
            android:gravity="end"
            android:maxLines="1"
            android:ellipsize="end" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_stats_row2"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:orientation="horizontal"
        android:visibility="gone">

        <TextView
            android:id="@+id/widget_stat3"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text=""
            android:textColor="#6E6E73"
            android:textSize="11sp"
            android:maxLines="1"
            android:ellipsize="end" />

        <TextView
            android:id="@+id/widget_stat4"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text=""
            android:textColor="#6E6E73"
            android:textSize="11sp"
            android:gravity="end"
            android:maxLines="1"
            android:ellipsize="end" />
    </LinearLayout>
</LinearLayout>`
      );

      for (const w of WIDGETS) {
        fs.writeFileSync(
          path.join(xmlDir, `widget_info_${w.type}.xml`),
          `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_bulky_card"
    android:minWidth="${w.minW}"
    android:minHeight="${w.minH}"
    android:minResizeWidth="40dp"
    android:minResizeHeight="40dp"
    android:maxResizeWidth="500dp"
    android:maxResizeHeight="500dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="${w.targetW}"
    android:targetCellHeight="${w.targetH}"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />`
        );
      }

      const providerPairs = WIDGETS.map(
        (w) => `      ${w.className}::class.java to "${w.type}"`
      ).join(',\n');

      // Base Widget Renderer + Providers
      fs.writeFileSync(
        path.join(javaDir, 'BulkyWidgetRenderer.kt'),
        `package ${pkg}.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import ${pkg}.R
import org.json.JSONObject

object BulkyWidgetRenderer {
  const val PREFS_NAME = "bulky_widget_prefs"
  const val KEY_DATA = "widget_json"

  fun updateAll(context: Context) {
    val mgr = AppWidgetManager.getInstance(context)
    val providers = listOf(
${providerPairs}
    )
    for ((cls, type) in providers) {
      val ids = mgr.getAppWidgetIds(ComponentName(context, cls))
      for (id in ids) {
        updateSingle(context, mgr, id, type)
      }
    }
  }

  fun updateSingle(context: Context, mgr: AppWidgetManager, widgetId: Int, type: String) {
    val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val raw = prefs.getString(KEY_DATA, null)
    val data = if (raw != null) try { JSONObject(raw) } catch (_: Exception) { JSONObject() } else JSONObject()

    // Independent per-widget settings override if configured
    val overridesObj = data.optJSONObject("overrides")
    val ov = overridesObj?.optJSONObject(type)

    val themeMode = ov?.optString("widgetTheme", "")?.takeIf { it.isNotEmpty() }
      ?: data.optString("widgetTheme", "dark")
    val isLight = themeMode == "light"
    val showLabels = if (ov != null && ov.has("showLabels")) ov.optBoolean("showLabels", true) else data.optBoolean("showLabels", true)
    val accentHex = ov?.optString("accentColor", "")?.takeIf { it.isNotEmpty() }
      ?: data.optString("accentColor", "#1677FF")
    val accentColor = try { Color.parseColor(accentHex) } catch (_: Exception) { Color.parseColor("#1677FF") }

    // Responsive size detection (1x1, 2x1, 2x2, 4x2, 4x4)
    val opts: Bundle = mgr.getAppWidgetOptions(widgetId)
    val minW = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 140)
    val minH = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110)
    val is1x1 = minW < 110 && minH < 110
    val is2x1 = minW >= 110 && minH < 110
    val isWideOrTall = minW >= 220 || minH >= 180

    val views = RemoteViews(context.packageName, R.layout.widget_bulky_card)
    views.setInt(R.id.widget_root, "setBackgroundResource", if (isLight) R.drawable.widget_bg_light else R.drawable.widget_bg_dark)
    views.setTextColor(R.id.widget_badge, accentColor)
    views.setTextColor(R.id.widget_value, if (isLight) Color.parseColor("#0F172A") else Color.parseColor("#F5F7FA"))
    views.setTextColor(R.id.widget_title, if (isLight) Color.parseColor("#475569") else Color.parseColor("#9BA3B0"))
    views.setTextColor(R.id.widget_subtitle, if (isLight) Color.parseColor("#64748B") else Color.parseColor("#6E6E73"))
    val statTextColor = if (isLight) Color.parseColor("#334155") else Color.parseColor("#CBD5E1")
    val statMutedColor = if (isLight) Color.parseColor("#64748B") else Color.parseColor("#9BA3B0")
    views.setTextColor(R.id.widget_stat1, accentColor)
    views.setTextColor(R.id.widget_stat2, statTextColor)
    views.setTextColor(R.id.widget_stat3, statMutedColor)
    views.setTextColor(R.id.widget_stat4, statMutedColor)

    views.setTextViewTextSize(R.id.widget_value, TypedValue.COMPLEX_UNIT_SP, if (is1x1) 15f else 20f)
    views.setViewVisibility(R.id.widget_badge, if (showLabels && !is1x1 && !is2x1) View.VISIBLE else View.GONE)
    views.setViewVisibility(R.id.widget_subtitle, if (is1x1) View.GONE else View.VISIBLE)

    var title = "Bulky"
    var value = "Open App"
    var subtitle = "Tap to view"
    var stat1 = ""
    var stat2 = ""
    var stat3 = ""
    var stat4 = ""
    var deepLink = "bulky://"

    when (type) {
      "daily_activity" -> {
        val steps = data.optInt("todaySteps", 0)
        val stepGoal = data.optInt("dailyStepsGoal", 10000)
        val kcal = data.optInt("todayKcal", 0)
        val activeMin = data.optInt("todayActiveMin", 0)
        val pct = if (stepGoal > 0) ((steps * 100) / stepGoal).coerceIn(0, 100) else 0
        title = "Daily Activity"
        value = "$steps steps"
        subtitle = "$pct% of $stepGoal goal · ~$kcal kcal"
        stat1 = "Goal: $pct%"
        stat2 = "$kcal kcal"
        stat3 = "Active: \${activeMin}m"
        stat4 = "Target: $stepGoal"
        deepLink = "bulky://profile"
      }
      "quick_start" -> {
        val activeTitle = data.optString("activeWorkoutTitle", "")
        val topRoutine = data.optString("topRoutineName", "Quick Workout")
        title = if (activeTitle.isNotEmpty()) "Active Session" else "Quick Start"
        value = if (activeTitle.isNotEmpty()) activeTitle else "Start Workout"
        subtitle = if (activeTitle.isNotEmpty()) "Tap to resume logging" else "Tap to start $topRoutine"
        stat1 = "Routine: $topRoutine"
        stat2 = "Tap to Launch"
        deepLink = "bulky://workout"
      }
      "workout_timer" -> {
        val startedMs = data.optLong("activeWorkoutStartedAtMs", 0L)
        val activeTitle = data.optString("activeWorkoutTitle", "")
        val lastDur = data.optString("lastWorkoutDuration", "0m")
        title = "Workout Timer"
        if (startedMs > 0L) {
          val elapsedSec = ((System.currentTimeMillis() - startedMs) / 1000L).coerceAtLeast(0L)
          val mins = elapsedSec / 60L
          val secs = elapsedSec % 60L
          value = String.format("%02d:%02d", mins, secs)
          subtitle = "Live · $activeTitle"
          stat1 = "Status: Active"
          stat2 = activeTitle
        } else {
          value = lastDur
          subtitle = "Last session duration"
          stat1 = "Status: Idle"
          stat2 = "Tap to start"
        }
        deepLink = "bulky://workout"
      }
      "streak" -> {
        val cur = data.optInt("currentStreak", 0)
        val best = data.optInt("bestStreak", 0)
        val activeDays = data.optInt("weekActiveDays", 0)
        val dayWord = if (cur == 1) "day" else "days"
        title = "Workout Streak"
        value = "$cur $dayWord"
        subtitle = "Best: $best days · $activeDays/7 this week"
        stat1 = "Current: $cur d"
        stat2 = "Best: $best d"
        stat3 = "This Week: $activeDays/7"
        stat4 = "Consistency"
        deepLink = "bulky://profile"
      }
      "set_tracker" -> {
        val primary = data.optString("setTrackerPrimary", "0 sets")
        val sub = data.optString("setTrackerSub", "Start workout to track")
        val done = data.optInt("setTrackerCompleted", 0)
        val total = data.optInt("setTrackerTotal", 0)
        title = "Set Tracker"
        value = primary
        subtitle = sub
        stat1 = "Completed: $done"
        stat2 = "Planned: $total"
        deepLink = "bulky://workout"
      }
      "weekly_goal" -> {
        val done = data.optInt("weeklyWorkouts", 0)
        val goal = data.optInt("weeklyGoal", 4)
        val dur = data.optString("weeklyDuration", "0m")
        val kcal = data.optInt("weeklyCalories", 0)
        val vol = data.optString("weeklyVolume", "0 kg")
        val pct = if (goal > 0) ((done * 100) / goal).coerceIn(0, 100) else 0
        title = "Weekly Statistics"
        value = "$done / $goal workouts"
        subtitle = "$pct% goal · $dur · ~$kcal kcal"
        stat1 = "Time: $dur"
        stat2 = "Vol: $vol"
        stat3 = "Burn: ~$kcal kcal"
        stat4 = "Goal: $pct%"
        deepLink = "bulky://profile"
      }
      "muscle_recovery" -> {
        val headline = data.optString("recoveryHeadline", "All Muscles 100%")
        val detail = data.optString("recoveryDetail", "Ready to train")
        val readyCnt = data.optString("recoveredCount", "6/6 ready")
        title = "Muscle Recovery"
        value = headline
        subtitle = detail
        stat1 = readyCnt
        stat2 = "72h Recovery Model"
        deepLink = "bulky://exercises"
      }
      "prs" -> {
        val prCount = data.optInt("totalPRs", 0)
        val latestPr = data.optString("latestPR", "Log sets to earn PRs")
        title = "Personal Records"
        value = "$prCount PRs"
        subtitle = latestPr
        stat1 = "All-Time PRs: $prCount"
        stat2 = "Tap for History"
        deepLink = "bulky://exercises"
      }
      "weight" -> {
        val w = data.optString("latestWeight", "—")
        val prev = data.optString("previousWeight", "—")
        val delta = data.optString("weightDelta", "No entries yet")
        title = "Weight Tracker"
        value = w
        subtitle = delta
        stat1 = "Current: $w"
        stat2 = "Previous: $prev"
        deepLink = "bulky://body"
      }
      "workout_schedule" -> {
        val todayPlan = data.optString("scheduleToday", "Free Training")
        val upcoming = data.optString("scheduleUpcoming", "Create a routine")
        val cnt = data.optInt("routinesCount", 0)
        title = "Workout Schedule"
        value = todayPlan
        subtitle = upcoming
        stat1 = "Routines: $cnt"
        stat2 = "Tap to Open"
        deepLink = "bulky://workout"
      }
      "volume" -> {
        val vol = data.optString("weeklyVolume", "0 kg")
        val sets = data.optInt("weeklySets", 0)
        title = "Training Volume"
        value = vol
        subtitle = "$sets sets this week"
        stat1 = "Volume: $vol"
        stat2 = "Sets: $sets"
        deepLink = "bulky://profile"
      }
      "last_workout" -> {
        val lwTitle = data.optString("lastWorkoutTitle", "No workouts yet")
        val lwMeta = data.optString("lastWorkoutMeta", "Tap to start training")
        title = "Last Workout"
        value = lwTitle
        subtitle = lwMeta
        stat1 = lwMeta
        stat2 = "History"
        deepLink = "bulky://"
      }
    }

    views.setTextViewText(R.id.widget_title, title)
    views.setTextViewText(R.id.widget_value, value)
    views.setTextViewText(R.id.widget_subtitle, subtitle)

    val showRow1 = !is1x1 && !is2x1 && (stat1.isNotEmpty() || stat2.isNotEmpty())
    val showRow2 = isWideOrTall && (stat3.isNotEmpty() || stat4.isNotEmpty())
    views.setViewVisibility(R.id.widget_stats_row1, if (showRow1) View.VISIBLE else View.GONE)
    views.setViewVisibility(R.id.widget_stats_row2, if (showRow2) View.VISIBLE else View.GONE)
    views.setTextViewText(R.id.widget_stat1, stat1)
    views.setTextViewText(R.id.widget_stat2, stat2)
    views.setTextViewText(R.id.widget_stat3, stat3)
    views.setTextViewText(R.id.widget_stat4, stat4)

    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(deepLink)).apply {
      setPackage(context.packageName)
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val pi = PendingIntent.getActivity(
      context,
      widgetId,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    views.setOnClickPendingIntent(R.id.widget_root, pi)
    mgr.updateAppWidget(widgetId, views)
  }
}

abstract class BaseBulkyWidgetProvider(private val widgetType: String) : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    for (id in appWidgetIds) {
      BulkyWidgetRenderer.updateSingle(context, appWidgetManager, id, widgetType)
    }
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle
  ) {
    BulkyWidgetRenderer.updateSingle(context, appWidgetManager, appWidgetId, widgetType)
  }
}
`
      );

      for (const w of WIDGETS) {
        fs.writeFileSync(
          path.join(javaDir, `${w.className}.kt`),
          `package ${pkg}.widgets

class ${w.className} : BaseBulkyWidgetProvider("${w.type}")
`
        );
      }

      fs.writeFileSync(
        path.join(javaDir, 'BulkyWidgetBridge.kt'),
        `package ${pkg}.widgets

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class BulkyWidgetBridge(private val reactCtx: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactCtx) {

  override fun getName(): String = "BulkyWidgetBridge"

  @ReactMethod
  fun updateWidgetData(jsonString: String) {
    val prefs = reactCtx.getSharedPreferences(BulkyWidgetRenderer.PREFS_NAME, Context.MODE_PRIVATE)
    prefs.edit().putString(BulkyWidgetRenderer.KEY_DATA, jsonString).apply()
    BulkyWidgetRenderer.updateAll(reactCtx)
  }

  @ReactMethod
  fun refreshAllWidgets() {
    BulkyWidgetRenderer.updateAll(reactCtx)
  }
}
`
      );

      fs.writeFileSync(
        path.join(javaDir, 'BulkyWidgetPackage.kt'),
        `package ${pkg}.widgets

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class BulkyWidgetPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
    return listOf(BulkyWidgetBridge(reactContext))
  }

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
    return emptyList()
  }
}
`
      );

      return mod;
    },
  ]);

  return config;
};

module.exports = withBulkyWidgets;
