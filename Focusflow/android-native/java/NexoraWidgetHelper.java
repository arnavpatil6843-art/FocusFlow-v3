package com.nexora.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Bundle;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class NexoraWidgetHelper {
    public static final String PREFS = "NexoraWidgetPrefs";

    public static final int TYPE_HUB = 1;
    public static final int TYPE_SCORE = 2;
    public static final int TYPE_STUDY = 3;
    public static final int TYPE_NEXT_TASK = 4;
    public static final int TYPE_TOP_TASKS = 5;
    public static final int TYPE_HABITS = 6;
    public static final int TYPE_SCREEN = 7;
    public static final int TYPE_FITNESS = 8;
    public static final int TYPE_GAUGE = 9;
    public static final int TYPE_DOCK = 10;

    private static SensorManager stepSensorManager = null;
    private static Sensor stepSensor = null;
    private static boolean stepListenerRegistered = false;

    public static void saveStats(Context ctx, JSONObject data) {
        if (data == null) return;
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit()
            .putString("score", data.optString("score", "0"))
            .putString("studyLabel", data.optString("studyLabel", "0.0h / 6.0h"))
            .putInt("studyMins", data.optInt("studyMins", 0))
            .putInt("studyTargetMins", Math.max(1, data.optInt("studyTargetMins", 360)))
            .putString("nextTaskTitle", data.optString("nextTaskTitle", "All tasks complete"))
            .putString("nextTaskTime", data.optString("nextTaskTime", ""))
            .putString("topTasksJson", data.optString("topTasksJson", "[]"))
            .putInt("habitPct", data.optInt("habitPct", 0))
            .putString("habitLabel", data.optString("habitLabel", "0/0"))
            .putString("weekHabitDotsJson", data.optString("weekHabitDotsJson", "[0,0,0,0,0,0,0]"))
            .putString("weekStudyPctJson", data.optString("weekStudyPctJson", "[0,0,0,0,0,0,0]"))
            .putInt("screenMins", data.optInt("screenMins", 0))
            .putString("fitnessLabel", data.optString("fitnessLabel", "Move Today"))
            .putInt("fitnessMins7d", data.optInt("fitnessMins7d", 0))
            .putBoolean("themeWidgets", data.optBoolean("themeWidgets", true))
            .putInt("glassAlpha", data.optInt("glassAlpha", 12))
            .putString("themeAccent", data.optString("themeAccent", "#D4C4A8"))
            .putString("themeSecondary", data.optString("themeSecondary", "#55A88B"))
            .putString("themeBg", data.optString("themeBg", "#101218"))
            .putString("themeConcept", data.optString("themeConcept", "none"))
            .apply();
    }

    public static int parseColorSafe(String hex, int fallback) {
        try {
            if (hex != null && !hex.isEmpty()) return Color.parseColor(hex);
        } catch (Exception ignored) {}
        return fallback;
    }

    public static int getActiveAccent(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return parseColorSafe(sp.getString("themeAccent", "#D4C4A8"), Color.parseColor("#D4C4A8"));
    }

    public static int getActiveSecondary(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return parseColorSafe(sp.getString("themeSecondary", "#55A88B"), Color.parseColor("#55A88B"));
    }

    public static int getActiveBg(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return parseColorSafe(sp.getString("themeBg", "#101218"), Color.parseColor("#101218"));
    }

    public static String getActiveConcept(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("themeConcept", "none");
    }

    public static String getBadgeLabel(String concept) {
        if (concept == null) return "NEXORA";
        switch (concept) {
            case "f1-pitwall": return "RACE CONTROL";
            case "porsche-gt": return "SPORT CHRONO";
            case "f22-stealth": return "TAC-ALERT";
            case "mission-control": return "FLIGHT DECK";
            case "spider-man": return "SPIDER-SENSE";
            case "crimson-alloy": return "J.A.R.V.I.S.";
            case "crimson-tactical": return "MAX EFFORT";
            case "noir-kevlar": return "WAYNETECH";
            case "velvet-coin": return "CONTINENTAL";
            case "liquid-obsidian": return "SYMBIOTE";
            case "swiss-horology": return "CHRONOGRAPH";
            case "rangefinder-brass": return "OPTICAL";
            case "nixie-lab": return "LAB BENCH";
            case "titanium-studio": return "STUDIO PRO";
            case "event-horizon": return "ENDURANCE";
            case "damascus-forge": return "THE FORGE";
            case "obsidian-iron": return "OBSIDIAN";
            case "amber-dune": return "MERIDIAN";
            case "kyoto-bamboo": return "SANCTUARY";
            case "abyssal-monarch": return "[ SYSTEM ]";
            default: return "NEXORA";
        }
    }

    // Hardware Step Counter (Sensor.TYPE_STEP_COUNTER on Galaxy F23 5G)
    public static void initStepTracker(Context ctx) {
        if (stepListenerRegistered) return;
        try {
            stepSensorManager = (SensorManager) ctx.getSystemService(Context.SENSOR_SERVICE);
            if (stepSensorManager == null) return;
            stepSensor = stepSensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            if (stepSensor == null) return;

            stepSensorManager.registerListener(new SensorEventListener() {
                @Override
                public void onSensorChanged(SensorEvent event) {
                    if (event == null || event.values.length == 0) return;
                    int total = Math.round(event.values[0]);
                    SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                    String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                    String lastDate = sp.getString("step_date", "");
                    int bootOffset = sp.getInt("step_boot_offset", 0);

                    if (!today.equals(lastDate) || bootOffset == 0 || total < bootOffset) {
                        bootOffset = total;
                        sp.edit().putString("step_date", today).putInt("step_boot_offset", bootOffset).apply();
                    }
                    int daily = Math.max(0, total - bootOffset);
                    sp.edit().putInt("daily_steps", daily).apply();
                }

                @Override
                public void onAccuracyChanged(Sensor sensor, int accuracy) {}
            }, stepSensor, SensorManager.SENSOR_DELAY_UI);

            stepListenerRegistered = true;
        } catch (Throwable ignored) {}
    }

    public static int getDailySteps(Context ctx) {
        initStepTracker(ctx);
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return sp.getInt("daily_steps", 0);
    }

    public static void refreshAllWidgets(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        Class<?>[] classes = new Class<?>[]{
            NexoraWidgetProvider.class, NexoraWidgetScoreProvider.class, NexoraWidgetStudyProvider.class,
            NexoraWidgetNextTaskProvider.class, NexoraWidgetTasksProvider.class, NexoraWidgetHabitsProvider.class,
            NexoraWidgetScreenProvider.class, NexoraWidgetFitnessProvider.class, NexoraWidgetGaugeProvider.class,
            NexoraWidgetDockProvider.class
        };
        int[] types = new int[]{
            TYPE_HUB, TYPE_SCORE, TYPE_STUDY, TYPE_NEXT_TASK, TYPE_TOP_TASKS,
            TYPE_HABITS, TYPE_SCREEN, TYPE_FITNESS, TYPE_GAUGE, TYPE_DOCK
        };
        for (int i = 0; i < classes.length; i++) {
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, classes[i]));
            if (ids != null && ids.length > 0) updateWidgets(ctx, mgr, ids, types[i]);
        }
    }

    private static String getDashboardAction(int type) {
        switch (type) {
            case TYPE_SCORE: return "go_analytics";
            case TYPE_STUDY: return "go_study";
            case TYPE_NEXT_TASK:
            case TYPE_TOP_TASKS: return "go_timetable";
            case TYPE_HABITS: return "go_habits";
            case TYPE_SCREEN:
            case TYPE_GAUGE: return "go_analytics";
            case TYPE_FITNESS: return "go_fitness";
            default: return "go_home";
        }
    }

    public static void updateWidgets(Context ctx, AppWidgetManager mgr, int[] ids, int type) {
        if (type == TYPE_DOCK) {
            for (int id : ids) {
                RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.focusflow_widget_dock);
                views.setOnClickPendingIntent(R.id.dock_task, actionPi(ctx, 101, "add_task"));
                views.setOnClickPendingIntent(R.id.dock_focus, actionPi(ctx, 102, "start_focus"));
                views.setOnClickPendingIntent(R.id.dock_fitness, actionPi(ctx, 103, "log_workout"));
                views.setOnClickPendingIntent(R.id.dock_style, actionPi(ctx, 104, "open_style"));
                mgr.updateAppWidget(id, views);
            }
            return;
        }

        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        PendingIntent pi = actionPi(ctx, 200 + type, getDashboardAction(type));

        for (int id : ids) {
            Bundle opts = mgr.getAppWidgetOptions(id);
            int wDp = opts != null ? opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 220) : 220;
            int hDp = opts != null ? opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110) : 110;
            int bmpW = Math.max(240, Math.min(980, Math.round(wDp * 2.4f)));
            int bmpH = Math.max(160, Math.min(980, Math.round(hDp * 2.4f)));

            Bitmap bmp = renderWidgetBitmap(ctx, type, sp, bmpW, bmpH);
            RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.focusflow_widget_canvas);
            views.setImageViewBitmap(R.id.widget_canvas_img, bmp);
            views.setOnClickPendingIntent(R.id.widget_root, pi);
            mgr.updateAppWidget(id, views);
        }
    }

    private static PendingIntent actionPi(Context ctx, int reqCode, String action) {
        Intent i = new Intent(ctx, MainActivity.class);
        i.putExtra("nxAction", action);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, reqCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void drawConceptBackdrop(Canvas c, String concept, int w, int h, int accent, int sec, float s, float corner) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float pad = 18f * s;

        if ("f1-pitwall".equals(concept)) {
            p.setColor(Color.argb(26, 255, 255, 255));
            p.setStrokeWidth(2f * s);
            for (int x = -h; x < w + h; x += (int)(16f * s)) c.drawLine(x, 0, x + h, h, p);
            p.setColor(accent);
            c.drawRoundRect(new RectF(pad, pad * 0.4f, w * 0.56f, pad * 0.4f + 5f * s), 3f, 3f, p);
            Paint chk = new Paint(Paint.ANTI_ALIAS_FLAG);
            float sz = 7f * s;
            for (int r = 0; r < 2; r++) {
                for (int col = 0; col < 5; col++) {
                    if ((r + col) % 2 == 0) {
                        chk.setColor(Color.argb(95, 255, 255, 255));
                        c.drawRect(w - pad - (col + 1) * sz, pad * 0.35f + r * sz, w - pad - col * sz, pad * 0.35f + (r + 1) * sz, chk);
                    }
                }
            }
        } else if ("spider-man".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(1.5f * s);
            p.setColor(Color.argb(64, 255, 255, 255));
            float wr = Math.min(w, h) * 0.48f;
            for (int i = 0; i <= 4; i++) {
                double ang = (Math.PI / 2.0) * (i / 4.0);
                c.drawLine(0, 0, (float)(Math.cos(ang) * wr), (float)(Math.sin(ang) * wr), p);
            }
            for (float f : new float[]{0.35f, 0.65f, 0.92f}) {
                c.drawArc(new RectF(-wr * f, -wr * f, wr * f, wr * f), 0, 90, false, p);
            }
            p.setColor(Color.argb(72, Color.red(sec), Color.green(sec), Color.blue(sec)));
            c.drawArc(new RectF(w - wr * 0.65f, h - wr * 0.65f, w + wr * 0.65f, h + wr * 0.65f), 180, 90, false, p);
        } else if ("crimson-alloy".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setColor(Color.argb(75, Color.red(sec), Color.green(sec), Color.blue(sec)));
            p.setStrokeWidth(2f * s);
            float b = 18f * s;
            c.drawLine(pad * 0.6f, pad * 0.6f, pad * 0.6f + b, pad * 0.6f, p);
            c.drawLine(pad * 0.6f, pad * 0.6f, pad * 0.6f, pad * 0.6f + b, p);
            c.drawLine(w - pad * 0.6f, h - pad * 0.6f, w - pad * 0.6f - b, h - pad * 0.6f, p);
            c.drawLine(w - pad * 0.6f, h - pad * 0.6f, w - pad * 0.6f, h - pad * 0.6f - b, p);
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.argb(140, Color.red(accent), Color.green(accent), Color.blue(accent)));
            c.drawCircle(w - pad * 0.8f, pad * 0.8f, 3f * s, p);
            c.drawCircle(pad * 0.8f, h - pad * 0.8f, 3f * s, p);
        } else if ("crimson-tactical".equals(concept)) {
            Path slash = new Path();
            slash.moveTo(w - 60f * s, 0); slash.lineTo(w - 42f * s, 0); slash.lineTo(w, 42f * s); slash.lineTo(w, 24f * s); slash.close();
            p.setColor(Color.argb(150, Color.red(accent), Color.green(accent), Color.blue(accent)));
            c.drawPath(slash, p);
        } else if ("swiss-horology".equals(concept) || "velvet-coin".equals(concept)) {
            p.setColor(Color.argb(14, 255, 255, 255));
            p.setStrokeWidth(6f * s);
            for (int x = 0; x < w; x += (int)(18f * s)) c.drawLine(x, 0, x, h, p);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(1.5f * s);
            p.setColor(Color.argb(95, Color.red(accent), Color.green(accent), Color.blue(accent)));
            float ins = 8f * s;
            c.drawRoundRect(new RectF(ins, ins, w - ins, h - ins), Math.max(4f, corner - ins), Math.max(4f, corner - ins), p);
            if ("velvet-coin".equals(concept)) {
                p.setStyle(Paint.Style.FILL);
                p.setColor(Color.argb(210, 159, 18, 57));
                c.drawCircle(w - pad * 1.1f, pad * 1.0f, 7f * s, p);
            }
        } else if ("f22-stealth".equals(concept) || "noir-kevlar".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(1.3f * s);
            p.setColor(Color.argb(46, Color.red(accent), Color.green(accent), Color.blue(accent)));
            p.setPathEffect(new DashPathEffect(new float[]{6f * s, 6f * s}, 0));
            c.drawCircle(w * 0.85f, h * 0.55f, h * 0.48f, p);
            c.drawCircle(w * 0.85f, h * 0.55f, h * 0.28f, p);
        } else if ("mission-control".equals(concept) || "event-horizon".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(2.4f * s);
            p.setColor(Color.argb(95, Color.red(accent), Color.green(accent), Color.blue(accent)));
            c.drawOval(new RectF(w * 0.42f, h * 0.35f, w * 1.18f, h * 1.25f), p);
        } else if ("abyssal-monarch".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(2f * s);
            p.setColor(Color.argb(105, Color.red(sec), Color.green(sec), Color.blue(sec)));
            Path d = new Path();
            d.moveTo(w - 22f * s, 10f * s); d.lineTo(w - 10f * s, 22f * s); d.lineTo(w - 22f * s, 34f * s); d.lineTo(w - 34f * s, 22f * s); d.close();
            c.drawPath(d, p);
        } else if ("porsche-gt".equals(concept)) {
            p.setColor(accent);
            c.drawRoundRect(new RectF(pad, pad * 0.35f, w - pad, pad * 0.35f + 4f * s), 4f, 4f, p);
        } else if ("damascus-forge".equals(concept) || "obsidian-iron".equals(concept)) {
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(2f * s);
            p.setColor(Color.argb(56, Color.red(accent), Color.green(accent), Color.blue(accent)));
            c.drawLine(w * 0.58f, 0, w * 0.72f, h * 0.45f, p);
            c.drawLine(w * 0.72f, h * 0.45f, w * 0.65f, h, p);
        }
    }

    private static Bitmap renderWidgetBitmap(Context ctx, int type, SharedPreferences sp, int w, int h) {
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        float s = Math.max(0.65f, Math.min(2.15f, Math.min(w / 380f, h / 210f)));
        float pad = 22f * s;

        boolean useTheme = sp.getBoolean("themeWidgets", true);
        int glassPct = Math.max(0, Math.min(60, sp.getInt("glassAlpha", 12)));
        int accent = useTheme ? parseColorSafe(sp.getString("themeAccent", "#D4C4A8"), Color.parseColor("#D4C4A8")) : Color.parseColor("#FFFFFF");
        int secondary = useTheme ? parseColorSafe(sp.getString("themeSecondary", "#55A88B"), Color.parseColor("#55A88B")) : Color.argb(220, 226, 232, 240);
        int bgCol = parseColorSafe(sp.getString("themeBg", "#101218"), Color.parseColor("#101218"));
        String concept = useTheme ? sp.getString("themeConcept", "none") : "translucent";

        int cream = Color.parseColor("#FFFFFF");
        int muted = useTheme ? Color.parseColor("#C2BCB2") : Color.argb(220, 238, 240, 246);
        int track = useTheme ? Color.argb(58, 255, 255, 255) : Color.argb(72, 255, 255, 255);

        float corner = ("f22-stealth".equals(concept) || "abyssal-monarch".equals(concept)) ? 10f * s : 26f * s;
        RectF cardRect = new RectF(2f, 2f, w - 2f, h - 2f);
        Path clipPath = new Path();
        clipPath.addRoundRect(cardRect, corner, corner, Path.Direction.CW);
        c.save();
        c.clipPath(clipPath);

        Paint cardBgP = new Paint(Paint.ANTI_ALIAS_FLAG);
        if (useTheme) {
            int r = Color.red(bgCol), g = Color.green(bgCol), b = Color.blue(bgCol);
            int topCol = Color.argb(240, Math.min(255, r + 14), Math.min(255, g + 14), Math.min(255, b + 16));
            int botCol = Color.argb(246, r / 2, g / 2, b / 2);
            cardBgP.setShader(new LinearGradient(0, 0, w, h, topCol, botCol, Shader.TileMode.CLAMP));
        } else {
            // 12% ultra-clear smoked-glass (wallpaper clearly visible!)
            int a = Math.round((glassPct / 100f) * 255f);
            cardBgP.setShader(new LinearGradient(0, 0, 0, h, Color.argb(Math.max(18, a), 6, 8, 12), Color.argb(Math.max(28, a + 14), 4, 5, 8), Shader.TileMode.CLAMP));
        }
        c.drawRect(cardRect, cardBgP);

        if (useTheme) drawConceptBackdrop(c, concept, w, h, accent, secondary, s, corner);
        c.restore();

        Paint borderP = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderP.setStyle(Paint.Style.STROKE);
        borderP.setStrokeWidth(Math.max(1.8f, 2f * s));
        borderP.setColor(useTheme ? Color.argb(155, Color.red(accent), Color.green(accent), Color.blue(accent)) : Color.argb(75, 255, 255, 255));
        c.drawRoundRect(cardRect, corner, corner, borderP);

        int shadowCol = Color.argb(useTheme ? 95 : 155, 0, 0, 0);

        Paint titleP = new Paint(Paint.ANTI_ALIAS_FLAG);
        titleP.setColor(accent);
        titleP.setTextSize(15.5f * s);
        titleP.setLetterSpacing(0.08f);
        titleP.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        titleP.setShadowLayer(4f, 0f, 1f, shadowCol);

        Paint bigP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bigP.setColor(cream);
        bigP.setTextSize(38f * s);
        bigP.setTypeface(Typeface.create("f1-pitwall".equals(concept) ? Typeface.SANS_SERIF : Typeface.SERIF,
            "f1-pitwall".equals(concept) ? Typeface.BOLD_ITALIC : Typeface.BOLD));
        bigP.setShadowLayer(6f, 0f, 2f, shadowCol);

        Paint subP = new Paint(Paint.ANTI_ALIAS_FLAG);
        subP.setColor(muted);
        subP.setTextSize(15.5f * s);
        subP.setShadowLayer(4f, 0f, 1f, shadowCol);

        Paint bodyP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bodyP.setColor(cream);
        bodyP.setTextSize(18.5f * s);
        bodyP.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        bodyP.setShadowLayer(4f, 0f, 1f, shadowCol);

        int scoreVal = 0;
        try { scoreVal = Integer.parseInt(sp.getString("score", "0")); } catch (Exception ignored) {}
        String studyLabel = sp.getString("studyLabel", "0.0h / 6.0h");
        int studyMins = sp.getInt("studyMins", 0);
        int studyTarget = Math.max(1, sp.getInt("studyTargetMins", 360));
        int studyPct = Math.min(100, Math.round((studyMins * 100f) / studyTarget));
        String nextTitle = sp.getString("nextTaskTitle", "All tasks complete");
        String nextTime = sp.getString("nextTaskTime", "");
        int habitPct = sp.getInt("habitPct", 0);
        String habitLabel = sp.getString("habitLabel", "0/0");
        int screenMins = sp.getInt("screenMins", 0);
        String fitnessLabel = sp.getString("fitnessLabel", "Move Today");
        int fitMins = sp.getInt("fitnessMins7d", 0);
        int liveSteps = getDailySteps(ctx);

        String brand = useTheme ? getBadgeLabel(concept) : "NEXORA";
        float topY = pad + 16f * s;

        if (type == TYPE_HUB) {
            c.drawText(brand + " HUB", pad, topY, titleP);
            float r = Math.min((h - pad * 2) * 0.34f, w * 0.145f);
            drawConceptRing(c, concept, w - pad - r, h * 0.55f, r, scoreVal, accent, secondary, track, bigP, s);
            float textMaxW = w - pad * 3 - r * 2;
            c.drawText("Study: " + studyLabel, pad, h * 0.44f, bodyP);
            drawConceptBar(c, concept, pad, h * 0.50f, Math.max(80f, textMaxW), 11f * s, studyPct, accent, secondary, track);
            c.drawText("Next: " + ellipsize(nextTitle, Math.max(12, (int)(textMaxW / (10f * s)))), pad, h * 0.75f, bodyP);
            c.drawText((nextTime.isEmpty() ? "" : nextTime + " • ") + "Habits " + habitLabel, pad, h * 0.90f, subP);
        } else if (type == TYPE_SCORE) {
            c.drawText(brand + " SCORE", pad, topY, titleP);
            if (w < h * 1.35f) {
                float r = Math.min(w, h - pad * 2.4f) * 0.32f;
                drawConceptRing(c, concept, w * 0.5f, h * 0.54f, r, scoreVal, accent, secondary, track, bigP, s);
                subP.setTextAlign(Paint.Align.CENTER);
                c.drawText("Study " + studyPct + "% • Habits " + habitPct + "%", w * 0.5f, h - pad * 0.65f, subP);
            } else {
                float r = Math.min((h - pad * 2.5f) * 0.42f, w * 0.18f);
                float cx = pad + r + 4f * s;
                drawConceptRing(c, concept, cx, h * 0.58f, r, scoreVal, accent, secondary, track, bigP, s);
                float tx = cx + r + 20f * s;
                c.drawText(scoreVal + " / 100", tx, h * 0.56f, bigP);
                c.drawText("Study " + studyPct + "%  •  Habits " + habitPct + "%", tx, h * 0.78f, subP);
            }
        } else if (type == TYPE_STUDY) {
            c.drawText("STUDY DIAL", pad, topY, titleP);
            float r = Math.min((h - pad * 2.4f) * 0.40f, w * 0.18f);
            float cx = pad + r + 4f * s;
            drawConceptRing(c, concept, cx, h * 0.58f, r, studyPct, secondary, accent, track, bigP, s);
            float tx = cx + r + 18f * s;
            if (tx + 90f * s < w) {
                c.drawText(studyLabel, tx, h * 0.56f, bodyP);
                c.drawText(studyPct + "% of daily goal", tx, h * 0.76f, subP);
            }
        } else if (type == TYPE_NEXT_TASK) {
            c.drawText("NEXT TASK", pad, topY, titleP);
            Paint bar = new Paint(Paint.ANTI_ALIAS_FLAG);
            bar.setColor(accent);
            c.drawRoundRect(new RectF(pad, h * 0.38f, pad + 7f * s, h - pad), 4f * s, 4f * s, bar);
            c.drawText(ellipsize(nextTitle, Math.max(14, (int)((w - pad * 3) / (11f * s)))), pad + 18f * s, h * 0.56f, bodyP);
            c.drawText(nextTime.isEmpty() ? "Tap to open Timetable" : "Scheduled: " + nextTime, pad + 18f * s, h * 0.78f, subP);
        } else if (type == TYPE_TOP_TASKS) {
            c.drawText("TODAY'S SCHEDULE", pad, topY, titleP);
            try {
                JSONArray arr = new JSONArray(sp.getString("topTasksJson", "[]"));
                if (arr.length() == 0) {
                    c.drawText("All tasks complete today", pad, h * 0.58f, bodyP);
                } else {
                    int count = Math.min(3, arr.length());
                    float rowStep = (h - pad * 2.5f) / 3f;
                    for (int i = 0; i < count; i++) {
                        JSONObject o = arr.getJSONObject(i);
                        float y = pad * 2.1f + i * rowStep + 14f * s;
                        Paint dot = new Paint(Paint.ANTI_ALIAS_FLAG);
                        dot.setColor(i == 0 ? accent : secondary);
                        c.drawCircle(pad + 6f * s, y - 6f * s, 5.5f * s, dot);
                        c.drawText(ellipsize(o.optString("title", ""), Math.max(14, (int)((w - 130f * s) / (11f * s)))), pad + 20f * s, y, bodyP);
                        subP.setTextAlign(Paint.Align.RIGHT);
                        c.drawText(o.optString("time", ""), w - pad, y, subP);
                        subP.setTextAlign(Paint.Align.LEFT);
                    }
                }
            } catch (Exception ignored) {
                c.drawText(ellipsize(nextTitle, 22), pad, h * 0.58f, bodyP);
            }
        } else if (type == TYPE_HABITS) {
            c.drawText("HABIT RHYTHM", pad, topY, titleP);
            c.drawText(habitLabel + " (" + habitPct + "%)", pad, h * 0.44f, bodyP);
            drawWeekDots(c, sp.getString("weekHabitDotsJson", "[]"), pad, w - pad * 2, h * 0.70f, accent, secondary, track, subP, s);
        } else if (type == TYPE_SCREEN) {
            c.drawText("SCREEN TIME", pad, topY, titleP);
            c.drawText((screenMins / 60) + "h " + (screenMins % 60) + "m", pad, h * 0.52f, bigP);
            int pct = Math.min(100, Math.round((screenMins * 100f) / 240f));
            drawConceptBar(c, concept, pad, h * 0.66f, w - pad * 2, 13f * s, pct, accent, secondary, track);
            c.drawText("Tap for Analytics", pad, h - pad * 0.6f, subP);
        } else if (type == TYPE_FITNESS) {
            c.drawText("FITNESS & STEPS", pad, topY, titleP);
            c.drawText(fitnessLabel + " • " + liveSteps + " steps", pad, h * 0.48f, bodyP);
            c.drawText("7d activity: " + fitMins + " mins", pad, h * 0.66f, subP);
            drawConceptBar(c, concept, pad, h * 0.76f, w - pad * 2, 11f * s, Math.min(100, fitMins), secondary, accent, track);
        } else if (type == TYPE_GAUGE) {
            c.drawText("7-DAY STUDY MOMENTUM", pad, topY, titleP);
            drawSparkBars(c, sp.getString("weekStudyPctJson", "[]"), pad, w - pad * 2, h * 0.30f, h - pad * 0.8f, accent, secondary, track);
        }
        return bmp;
    }

    private static void drawConceptRing(Canvas c, String concept, float cx, float cy, float r, int pct, int fg, int sec, int bg, Paint textP, float s) {
        float stroke = Math.max(8f, 11f * s);
        RectF oval = new RectF(cx - r, cy - r, cx + r, cy + r);

        if ("f1-pitwall".equals(concept) || "porsche-gt".equals(concept)) {
            int segs = 20;
            int lit = Math.round((Math.max(0, Math.min(100, pct)) / 100f) * segs);
            Paint sp = new Paint(Paint.ANTI_ALIAS_FLAG);
            sp.setStyle(Paint.Style.STROKE);
            sp.setStrokeWidth(stroke);
            for (int i = 0; i < segs; i++) {
                float a0 = -225f + i * (270f / segs);
                sp.setColor(i < lit ? (i >= 16 ? Color.parseColor("#EF4444") : i >= 12 ? Color.parseColor("#FACC15") : Color.parseColor("#22C55E")) : bg);
                c.drawArc(oval, a0, (270f / segs) * 0.65f, false, sp);
            }
        } else {
            Paint pBg = new Paint(Paint.ANTI_ALIAS_FLAG);
            pBg.setStyle(Paint.Style.STROKE);
            pBg.setStrokeWidth(stroke);
            pBg.setColor(bg);
            c.drawArc(oval, 0, 360, false, pBg);

            Paint pFg = new Paint(Paint.ANTI_ALIAS_FLAG);
            pFg.setStyle(Paint.Style.STROKE);
            pFg.setStrokeWidth(stroke);
            pFg.setStrokeCap(Paint.Cap.ROUND);
            pFg.setColor(fg);
            c.drawArc(oval, -90, (Math.max(0, Math.min(100, pct)) / 100f) * 360f, false, pFg);

            if ("crimson-alloy".equals(concept) || "spider-man".equals(concept) || "swiss-horology".equals(concept)) {
                Paint inner = new Paint(Paint.ANTI_ALIAS_FLAG);
                inner.setStyle(Paint.Style.STROKE);
                inner.setStrokeWidth(Math.max(2f, 2.5f * s));
                inner.setColor(Color.argb(140, Color.red(sec), Color.green(sec), Color.blue(sec)));
                inner.setPathEffect(new DashPathEffect(new float[]{6f * s, 5f * s}, 0));
                c.drawCircle(cx, cy, r * 0.72f, inner);
            }
        }

        Paint num = new Paint(textP);
        num.setTextSize(Math.max(16f, r * 0.44f));
        num.setTextAlign(Paint.Align.CENTER);
        c.drawText(pct + "%", cx, cy + (num.getTextSize() * 0.35f), num);
    }

    private static void drawConceptBar(Canvas c, String concept, float x, float y, float w, float h, int pct, int fg, int sec, int bg) {
        if ("f1-pitwall".equals(concept) || "porsche-gt".equals(concept) || "crimson-tactical".equals(concept)) {
            int cells = 12;
            int lit = Math.round((Math.max(0, Math.min(100, pct)) / 100f) * cells);
            float gap = 4f;
            float cw = (w - gap * (cells - 1)) / cells;
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int i = 0; i < cells; i++) {
                p.setColor(i < lit ? fg : bg);
                float cx = x + i * (cw + gap);
                c.drawRoundRect(new RectF(cx, y, cx + cw, y + h), 3f, 3f, p);
            }
            return;
        }
        Paint pBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pBg.setColor(bg);
        c.drawRoundRect(new RectF(x, y, x + w, y + h), h / 2f, h / 2f, pBg);
        float fillW = Math.max(h, w * (Math.max(0, Math.min(100, pct)) / 100f));
        Paint pFg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pFg.setShader(new LinearGradient(x, y, x + fillW, y, fg, sec, Shader.TileMode.CLAMP));
        c.drawRoundRect(new RectF(x, y, x + fillW, y + h), h / 2f, h / 2f, pFg);
    }

    private static void drawWeekDots(Canvas c, String json, float startX, float availW, float cy, int gold, int sage, int bg, Paint lblP, float s) {
        try {
            JSONArray arr = new JSONArray(json);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            float step = availW / 7f;
            float r = Math.min(17f * s, step * 0.34f);
            lblP.setTextAlign(Paint.Align.CENTER);
            for (int i = 0; i < 7; i++) {
                int v = i < arr.length() ? arr.getInt(i) : 0;
                p.setColor(v >= 100 ? gold : v > 0 ? sage : bg);
                float cx = startX + step * i + step * 0.5f;
                c.drawCircle(cx, cy, r, p);
                c.drawText(v + "%", cx, cy + r + 16f * s, lblP);
            }
            lblP.setTextAlign(Paint.Align.LEFT);
        } catch (Exception ignored) {}
    }

    private static void drawSparkBars(Canvas c, String json, float startX, float availW, float topY, float bottomY, int gold, int sage, int bg) {
        try {
            JSONArray arr = new JSONArray(json);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            float step = availW / 7f;
            float barW = step * 0.56f;
            float maxH = Math.max(30f, bottomY - topY);
            for (int i = 0; i < 7; i++) {
                int v = i < arr.length() ? arr.getInt(i) : 0;
                float barH = Math.max(10f, (Math.min(100, v) / 100f) * maxH);
                float x = startX + i * step + (step - barW) * 0.5f;
                p.setColor(v >= 100 ? gold : v > 0 ? sage : bg);
                c.drawRoundRect(new RectF(x, bottomY - barH, x + barW, bottomY), 6, 6, p);
            }
        } catch (Exception ignored) {}
    }

    private static String ellipsize(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, Math.max(1, max - 1)) + "…";
    }
}
