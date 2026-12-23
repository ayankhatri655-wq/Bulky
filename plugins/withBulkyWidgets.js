const { withAndroidManifest, withDangerousMod, withMainApplication } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const WIDGETS = [
  { className: 'BulkyDailyActivityWidgetProvider', label: 'Bulky · Daily Activity & Steps', minW: '110dp', minH: '110dp', type: 'daily_activity' },
  { className: 'BulkyQuickStartWidgetProvider', label: 'Bulky · Quick Start Workout', minW: '110dp', minH: '60dp', type: 'quick_start' },
  { className: 'BulkyStreakWidgetProvider', label: 'Bulky · Workout Streak', minW: '110dp', minH: '110dp', type: 'streak' },
  { className: 'BulkyWeeklyGoalWidgetProvider', label: 'Bulky · Weekly Goal', minW: '180dp', minH: '110dp', type: 'weekly_goal' },
  { className: 'BulkyWeightTrackerWidgetProvider', label: 'Bulky · Weight Tracker', minW: '110dp', minH: '110dp', type: 'weight' },
  { className: 'BulkyTrainingVolumeWidgetProvider', label: 'Bulky · Training Volume', minW: '180dp', minH: '110dp', type: 'volume' },
  { className: 'BulkyPersonalRecordsWidgetProvider', label: 'Bulky · Personal Records', minW: '180dp', minH: '110dp', type: 'prs' },
  { className: 'BulkyLastWorkoutWidgetProvider', label: 'Bulky · Last Workout', minW: '180dp', minH: '110dp', type: 'last_workout' },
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

      // Drawable background & progress bar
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
    android:padding="14dp"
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
        android:layout_marginTop="4dp"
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
        android:textSize="22sp"
        android:textStyle="bold"
        android:maxLines="2"
        android:ellipsize="end" />

    <TextView
        android:id="@+id/widget_subtitle"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="Tap to open Bulky"
        android:textColor="#6E6E73"
        android:textSize="11sp"
        android:maxLines="2"
        android:ellipsize="end" />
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
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />`
        );
      }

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
      BulkyDailyActivityWidgetProvider::class.java to "daily_activity",
      BulkyQuickStartWidgetProvider::class.java to "quick_start",
      BulkyStreakWidgetProvider::class.java to "streak",
      BulkyWeeklyGoalWidgetProvider::class.java to "weekly_goal",
      BulkyWeightTrackerWidgetProvider::class.java to "weight",
      BulkyTrainingVolumeWidgetProvider::class.java to "volume",
      BulkyPersonalRecordsWidgetProvider::class.java to "prs",
      BulkyLastWorkoutWidgetProvider::class.java to "last_workout"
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

    val themeMode = data.optString("widgetTheme", "dark")
    val isLight = themeMode == "light"
    val showLabels = data.optBoolean("showLabels", true)
    val accentHex = data.optString("accentColor", "#1677FF")
    val accentColor = try { Color.parseColor(accentHex) } catch (_: Exception) { Color.parseColor("#1677FF") }

    val views = RemoteViews(context.packageName, R.layout.widget_bulky_card)
    views.setInt(R.id.widget_root, "setBackgroundResource", if (isLight) R.drawable.widget_bg_light else R.drawable.widget_bg_dark)
    views.setTextColor(R.id.widget_badge, accentColor)
    views.setTextColor(R.id.widget_value, if (isLight) Color.parseColor("#0F172A") else Color.parseColor("#F5F7FA"))
    views.setTextColor(R.id.widget_title, if (isLight) Color.parseColor("#475569") else Color.parseColor("#9BA3B0"))
    views.setTextColor(R.id.widget_subtitle, if (isLight) Color.parseColor("#64748B") else Color.parseColor("#6E6E73"))
    views.setViewVisibility(R.id.widget_badge, if (showLabels) View.VISIBLE else View.GONE)

    var title = "Bulky"
    var value = "Open App"
    var subtitle = "Tap to view"
    var deepLink = "bulky://"

    when (type) {
      "daily_activity" -> {
        val steps = data.optInt("todaySteps", 0)
        val stepGoal = data.optInt("dailyStepsGoal", 10000)
        val kcal = data.optInt("todayKcal", 0)
        val pct = if (stepGoal > 0) ((steps * 100) / stepGoal).coerceIn(0, 100) else 0
        title = "Daily Activity"
        value = "$steps steps"
        subtitle = "$pct% of $stepGoal goal · ~$kcal kcal"
        deepLink = "bulky://profile"
      }
      "quick_start" -> {
        val activeTitle = data.optString("activeWorkoutTitle", "")
        title = if (activeTitle.isNotEmpty()) "Active Session" else "Quick Start"
        value = if (activeTitle.isNotEmpty()) activeTitle else "Start Workout"
        subtitle = if (activeTitle.isNotEmpty()) "Tap to resume logging" else "Tap to log sets & PRs"
        deepLink = "bulky://workout"
      }
      "streak" -> {
        val cur = data.optInt("currentStreak", 0)
        val best = data.optInt("bestStreak", 0)
        val dayWord = if (cur == 1) "day" else "days"
        title = "Workout Streak"
        value = "$cur $dayWord"
        subtitle = "Best streak: $best days"
        deepLink = "bulky://profile"
      }
      "weekly_goal" -> {
        val done = data.optInt("weeklyWorkouts", 0)
        val goal = data.optInt("weeklyGoal", 4)
        val pct = if (goal > 0) ((done * 100) / goal).coerceIn(0, 100) else 0
        title = "Weekly Goal"
        value = "$done / $goal workouts"
        subtitle = "$pct% completed this week"
        deepLink = "bulky://profile"
      }
      "weight" -> {
        val w = data.optString("latestWeight", "—")
        val delta = data.optString("weightDelta", "No entries yet")
        title = "Weight Tracker"
        value = w
        subtitle = delta
        deepLink = "bulky://body"
      }
      "volume" -> {
        val vol = data.optString("weeklyVolume", "0 kg")
        val sets = data.optInt("weeklySets", 0)
        title = "Training Volume"
        value = vol
        subtitle = "$sets sets this week"
        deepLink = "bulky://profile"
      }
      "prs" -> {
        val prCount = data.optInt("totalPRs", 0)
        val latestPr = data.optString("latestPR", "Log sets to earn PRs")
        title = "Personal Records"
        value = "$prCount PRs"
        subtitle = latestPr
        deepLink = "bulky://exercises"
      }
      "last_workout" -> {
        val lwTitle = data.optString("lastWorkoutTitle", "No workouts yet")
        val lwMeta = data.optString("lastWorkoutMeta", "Tap to start training")
        title = "Last Workout"
        value = lwTitle
        subtitle = lwMeta
        deepLink = "bulky://"
      }
    }

    views.setTextViewText(R.id.widget_title, title)
    views.setTextViewText(R.id.widget_value, value)
    views.setTextViewText(R.id.widget_subtitle, subtitle)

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
