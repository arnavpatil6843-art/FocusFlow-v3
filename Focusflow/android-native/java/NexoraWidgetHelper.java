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
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Bundle;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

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
            .putString("themeAccent", data.optString("themeAccent", "#D4C4A8"))
            .putString("themeSecondary", data.optString("themeSecondary", "#55A88B"))
            .putString("themeBg", data.optString("themeBg", "#101218"))
            .putString("themeConcept", data.optString("themeConcept", "none"))
            .apply();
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
            int bmpW = Math.max(220, Math.min(960, Math.round(wDp * 2.2f)));
            int bmpH = Math.max(150, Math.min(960, Math.round(hDp * 2.2f)));

            Bitmap bmp = renderWidgetBitmap(type, sp, bmpW, bmpH);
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

    private static int parseColorSafe(String hex, int fallback) {
        try {
            if (hex != null && !hex.isEmpty()) return Color.parseColor(hex);
        } catch (Exception ignored) {}
        return fallback;
    }

    private static Bitmap renderWidgetBitmap(int type, SharedPreferences sp, int w, int h) {
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        float s = Math.max(0.65f, Math.min(2.1f, Math.min(w / 380f, h / 210f)));
        float pad = 22f * s;

        boolean useTheme = sp.getBoolean("themeWidgets", true);
        int accent = useTheme ? parseColorSafe(sp.getString("themeAccent", "#D4C4A8"), Color.parseColor("#D4C4A8")) : Color.parseColor("#FFFFFF");
        int secondary = useTheme ? parseColorSafe(sp.getString("themeSecondary", "#55A88B"), Color.parseColor("#55A88B")) : Color.argb(215, 226, 232, 240);
        int bgCol = parseColorSafe(sp.getString("themeBg", "#101218"), Color.parseColor("#101218"));
        String concept = useTheme ? sp.getString("themeConcept", "none") : "translucent";

        int cream = Color.parseColor("#FFFFFF");
        int muted = useTheme ? Color.parseColor("#B5AEA2") : Color.argb(215, 235, 238, 244);
        int track = useTheme ? Color.argb(52, 255, 255, 255) : Color.argb(66, 255, 255, 255);

        float corner = 26f * s;
        RectF cardRect = new RectF(2f, 2f, w - 2f, h - 2f);
        Paint cardBgP = new Paint(Paint.ANTI_ALIAS_FLAG);

        if (useTheme) {
            // Active theme card finish
            int endCol = Color.argb(238, Color.red(bgCol) / 2, Color.green(bgCol) / 2, Color.blue(bgCol) / 2);
            cardBgP.setShader(new LinearGradient(0, 0, w, h, Color.argb(232, Color.red(bgCol), Color.green(bgCol), Color.blue(bgCol)), endCol, Shader.TileMode.CLAMP));
        } else {
            // Translucent frosted glass mode — phone wallpaper clearly shows through!
            cardBgP.setShader(new LinearGradient(0, 0, 0, h, Color.argb(74, 255, 255, 255), Color.argb(58, 12, 16, 24), Shader.TileMode.CLAMP));
        }
        c.drawRoundRect(cardRect, corner, corner, cardBgP);

        Paint borderP = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderP.setStyle(Paint.Style.STROKE);
        borderP.setStrokeWidth(Math.max(1.6f, 1.8f * s));
        borderP.setColor(useTheme
            ? Color.argb(128, Color.red(accent), Color.green(accent), Color.blue(accent))
            : Color.argb(92, 255, 255, 255));
        c.drawRoundRect(cardRect, corner, corner, borderP);

        if (useTheme && "f1-pitwall".equals(concept)) {
            Paint line = new Paint(Paint.ANTI_ALIAS_FLAG);
            line.setColor(accent);
            c.drawRoundRect(new RectF(pad, pad * 0.42f, w - pad, pad * 0.42f + 4f * s), 4f, 4f, line);
        } else if (useTheme && "tron-grid".equals(concept)) {
            Paint gridP = new Paint(Paint.ANTI_ALIAS_FLAG);
            gridP.setColor(Color.argb(46, Color.red(accent), Color.green(accent), Color.blue(accent)));
            gridP.setStrokeWidth(1.5f);
            c.drawLine(0, h * 0.84f, w, h * 0.84f, gridP);
        }

        int shadowCol = Color.argb(useTheme ? 80 : 135, 0, 0, 0);

        Paint titleP = new Paint(Paint.ANTI_ALIAS_FLAG);
        titleP.setColor(accent);
        titleP.setTextSize(17f * s);
        titleP.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        titleP.setShadowLayer(4f, 0f, 1f, shadowCol);

        Paint bigP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bigP.setColor(cream);
        bigP.setTextSize(38f * s);
        bigP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        bigP.setShadowLayer(6f, 0f, 2f, shadowCol);

        Paint subP = new Paint(Paint.ANTI_ALIAS_FLAG);
        subP.setColor(muted);
        subP.setTextSize(16f * s);
        subP.setShadowLayer(4f, 0f, 1f, shadowCol);

        Paint bodyP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bodyP.setColor(cream);
        bodyP.setTextSize(19f * s);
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

        float topY = pad + 16f * s;

        if (type == TYPE_HUB) {
            c.drawText("NEXORA HUB", pad, topY, titleP);
            float r = Math.min((h - pad * 2) * 0.34f, w * 0.14f);
            drawRing(c, w - pad - r, h * 0.54f, r, scoreVal, accent, track, bigP, s);
            float textMaxW = w - pad * 3 - r * 2;
            c.drawText("Study: " + studyLabel, pad, h * 0.44f, bodyP);
            drawBar(c, pad, h * 0.50f, Math.max(80f, textMaxW), 11f * s, studyPct, accent, track);
            c.drawText("Next: " + ellipsize(nextTitle, Math.max(12, (int)(textMaxW / (10f * s)))), pad, h * 0.75f, bodyP);
            c.drawText((nextTime.isEmpty() ? "" : nextTime + " • ") + "Habits " + habitLabel, pad, h * 0.90f, subP);
        } else if (type == TYPE_SCORE) {
            c.drawText("DAILY SCORE", pad, topY, titleP);
            if (w < h * 1.35f) {
                float r = Math.min(w, h - pad * 2.4f) * 0.32f;
                drawRing(c, w * 0.5f, h * 0.55f, r, scoreVal, accent, track, bigP, s);
                subP.setTextAlign(Paint.Align.CENTER);
                c.drawText("Study " + studyPct + "% • Habits " + habitPct + "%", w * 0.5f, h - pad * 0.7f, subP);
            } else {
                float r = Math.min((h - pad * 2.5f) * 0.42f, w * 0.18f);
                float cx = pad + r + 4f * s;
                drawRing(c, cx, h * 0.58f, r, scoreVal, accent, track, bigP, s);
                float tx = cx + r + 20f * s;
                c.drawText(scoreVal + " / 100", tx, h * 0.56f, bigP);
                c.drawText("Study " + studyPct + "%  •  Habits " + habitPct + "%", tx, h * 0.78f, subP);
            }
        } else if (type == TYPE_STUDY) {
            c.drawText("STUDY DIAL", pad, topY, titleP);
            float r = Math.min((h - pad * 2.4f) * 0.40f, w * 0.18f);
            float cx = pad + r + 4f * s;
            drawRing(c, cx, h * 0.58f, r, studyPct, secondary, track, bigP, s);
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
            drawBar(c, pad, h * 0.66f, w - pad * 2, 13f * s, pct, accent, track);
            c.drawText("Tap for Analytics", pad, h - pad * 0.6f, subP);
        } else if (type == TYPE_FITNESS) {
            c.drawText("FITNESS & RECOVERY", pad, topY, titleP);
            c.drawText(fitnessLabel, pad, h * 0.48f, bodyP);
            c.drawText("7d activity: " + fitMins + " mins", pad, h * 0.66f, subP);
            drawBar(c, pad, h * 0.76f, w - pad * 2, 11f * s, Math.min(100, fitMins), secondary, track);
        } else if (type == TYPE_GAUGE) {
            c.drawText("7-DAY STUDY MOMENTUM", pad, topY, titleP);
            drawSparkBars(c, sp.getString("weekStudyPctJson", "[]"), pad, w - pad * 2, h * 0.30f, h - pad * 0.8f, accent, secondary, track);
        }
        return bmp;
    }

    private static void drawRing(Canvas c, float cx, float cy, float r, int pct, int fg, int bg, Paint textP, float s) {
        float stroke = Math.max(8f, 11f * s);
        Paint pBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pBg.setStyle(Paint.Style.STROKE);
        pBg.setStrokeWidth(stroke);
        pBg.setColor(bg);
        RectF oval = new RectF(cx - r, cy - r, cx + r, cy + r);
        c.drawArc(oval, 0, 360, false, pBg);

        Paint pFg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pFg.setStyle(Paint.Style.STROKE);
        pFg.setStrokeWidth(stroke);
        pFg.setStrokeCap(Paint.Cap.ROUND);
        pFg.setColor(fg);
        c.drawArc(oval, -90, (Math.max(0, Math.min(100, pct)) / 100f) * 360f, false, pFg);

        Paint num = new Paint(textP);
        num.setTextSize(Math.max(16f, r * 0.44f));
        num.setTextAlign(Paint.Align.CENTER);
        c.drawText(pct + "%", cx, cy + (num.getTextSize() * 0.35f), num);
    }

    private static void drawBar(Canvas c, float x, float y, float w, float h, int pct, int fg, int bg) {
        Paint pBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pBg.setColor(bg);
        c.drawRoundRect(new RectF(x, y, x + w, y + h), h / 2f, h / 2f, pBg);
        float fillW = Math.max(h, w * (Math.max(0, Math.min(100, pct)) / 100f));
        Paint pFg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pFg.setColor(fg);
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
