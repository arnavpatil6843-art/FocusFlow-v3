package com.focusflow.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.RemoteViews;

import com.getcapacitor.JSObject;

import org.json.JSONArray;
import org.json.JSONObject;

public class FocusFlowWidgetHelper {
    public static final String PREFS = "FocusFlowWidgetPrefs";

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

    public static void saveStats(Context ctx, JSObject data) {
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
            .apply();
    }

    public static void refreshAllWidgets(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        Class<?>[] classes = new Class<?>[]{
            FocusFlowWidgetProvider.class,
            FocusFlowWidgetScoreProvider.class,
            FocusFlowWidgetStudyProvider.class,
            FocusFlowWidgetNextTaskProvider.class,
            FocusFlowWidgetTasksProvider.class,
            FocusFlowWidgetHabitsProvider.class,
            FocusFlowWidgetScreenProvider.class,
            FocusFlowWidgetFitnessProvider.class,
            FocusFlowWidgetGaugeProvider.class,
            FocusFlowWidgetDockProvider.class
        };
        int[] types = new int[]{
            TYPE_HUB, TYPE_SCORE, TYPE_STUDY, TYPE_NEXT_TASK, TYPE_TOP_TASKS,
            TYPE_HABITS, TYPE_SCREEN, TYPE_FITNESS, TYPE_GAUGE, TYPE_DOCK
        };
        for (int i = 0; i < classes.length; i++) {
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, classes[i]));
            if (ids != null && ids.length > 0) {
                updateWidgets(ctx, mgr, ids, types[i]);
            }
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
        Bitmap bmp = renderWidgetBitmap(ctx, type, sp);
        Intent launch = new Intent(ctx, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(ctx, type, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        for (int id : ids) {
            RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.focusflow_widget_canvas);
            views.setImageViewBitmap(R.id.widget_canvas_img, bmp);
            views.setOnClickPendingIntent(R.id.widget_root, pi);
            mgr.updateAppWidget(id, views);
        }
    }

    private static PendingIntent actionPi(Context ctx, int reqCode, String action) {
        Intent i = new Intent(ctx, MainActivity.class);
        i.putExtra("ffAction", action);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(ctx, reqCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static Bitmap renderWidgetBitmap(Context ctx, int type, SharedPreferences sp) {
        int w = 480;
        int h = (type == TYPE_TOP_TASKS || type == TYPE_HUB) ? 260 : 220;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        int gold = Color.parseColor("#C5A46D");
        int sage = Color.parseColor("#8E9B80");
        int cream = Color.parseColor("#F5EFE6");
        int muted = Color.parseColor("#C4B7A6");
        int track = Color.argb(48, 255, 255, 255);

        Paint titleP = new Paint(Paint.ANTI_ALIAS_FLAG);
        titleP.setColor(gold);
        titleP.setTextSize(22f);
        titleP.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));

        Paint bigP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bigP.setColor(cream);
        bigP.setTextSize(46f);
        bigP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));

        Paint subP = new Paint(Paint.ANTI_ALIAS_FLAG);
        subP.setColor(muted);
        subP.setTextSize(22f);

        Paint bodyP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bodyP.setColor(cream);
        bodyP.setTextSize(24f);
        bodyP.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));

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

        if (type == TYPE_HUB) {
            c.drawText("FOCUSFLOW HUB", 28, 42, titleP);
            drawRing(c, 395, 118, 56, scoreVal, gold, track, bigP);
            c.drawText("Study: " + studyLabel, 28, 94, bodyP);
            drawBar(c, 28, 110, 285, 14, studyPct, gold, track);
            c.drawText("Next: " + ellipsize(nextTitle, 22), 28, 174, bodyP);
            c.drawText(nextTime.isEmpty() ? "Habits: " + habitLabel : nextTime + "  •  Habits " + habitLabel, 28, 212, subP);
        } else if (type == TYPE_SCORE) {
            c.drawText("DAILY SCORE", 28, 42, titleP);
            drawRing(c, 105, 132, 62, scoreVal, gold, track, bigP);
            c.drawText(scoreVal + " / 100", 198, 122, bigP);
            c.drawText("Study " + studyPct + "%  •  Habits " + habitPct + "%", 198, 164, subP);
        } else if (type == TYPE_STUDY) {
            c.drawText("STUDY DIAL", 28, 42, titleP);
            drawRing(c, 105, 132, 62, studyPct, sage, track, bigP);
            c.drawText(studyLabel, 198, 124, bodyP);
            c.drawText(studyPct + "% of daily goal", 198, 162, subP);
        } else if (type == TYPE_NEXT_TASK) {
            c.drawText("NEXT TASK", 28, 42, titleP);
            Paint bar = new Paint(Paint.ANTI_ALIAS_FLAG);
            bar.setColor(gold);
            c.drawRoundRect(new RectF(28, 74, 38, 184), 5, 5, bar);
            c.drawText(ellipsize(nextTitle, 24), 56, 118, bodyP);
            c.drawText(nextTime.isEmpty() ? "Tap to open Timetable" : "Scheduled: " + nextTime, 56, 160, subP);
        } else if (type == TYPE_TOP_TASKS) {
            c.drawText("TODAY'S SCHEDULE", 28, 42, titleP);
            try {
                JSONArray arr = new JSONArray(sp.getString("topTasksJson", "[]"));
                if (arr.length() == 0) {
                    c.drawText("All tasks complete today", 28, 132, bodyP);
                } else {
                    for (int i = 0; i < Math.min(3, arr.length()); i++) {
                        JSONObject o = arr.getJSONObject(i);
                        int y = 92 + i * 62;
                        Paint dot = new Paint(Paint.ANTI_ALIAS_FLAG);
                        dot.setColor(i == 0 ? gold : sage);
                        c.drawCircle(36, y - 8, 7, dot);
                        c.drawText(ellipsize(o.optString("title", ""), 20), 58, y, bodyP);
                        c.drawText(o.optString("time", ""), 365, y, subP);
                    }
                }
            } catch (Exception ignored) {
                c.drawText(ellipsize(nextTitle, 24), 28, 120, bodyP);
            }
        } else if (type == TYPE_HABITS) {
            c.drawText("HABIT RHYTHM", 28, 42, titleP);
            c.drawText(habitLabel + " (" + habitPct + "%)", 28, 92, bodyP);
            drawWeekDots(c, sp.getString("weekHabitDotsJson", "[]"), 28, 152, gold, sage, track, subP);
        } else if (type == TYPE_SCREEN) {
            c.drawText("SCREEN TIME", 28, 42, titleP);
            c.drawText((screenMins / 60) + "h " + (screenMins % 60) + "m", 28, 114, bigP);
            int pct = Math.min(100, Math.round((screenMins * 100f) / 240f));
            drawBar(c, 28, 146, 420, 18, pct, gold, track);
            c.drawText("Daily reference gauge (4h)", 28, 192, subP);
        } else if (type == TYPE_FITNESS) {
            c.drawText("FITNESS & RECOVERY", 28, 42, titleP);
            c.drawText(fitnessLabel, 28, 102, bodyP);
            c.drawText("7d movement: " + sp.getInt("fitnessMins7d", 0) + " mins", 28, 142, subP);
            drawBar(c, 28, 168, 420, 14, Math.min(100, sp.getInt("fitnessMins7d", 0)), sage, track);
        } else if (type == TYPE_GAUGE) {
            c.drawText("7-DAY STUDY MOMENTUM", 28, 42, titleP);
            drawSparkBars(c, sp.getString("weekStudyPctJson", "[]"), 32, 185, gold, sage, track);
        }
        return bmp;
    }

    private static void drawRing(Canvas c, float cx, float cy, float r, int pct, int fg, int bg, Paint textP) {
        Paint pBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pBg.setStyle(Paint.Style.STROKE);
        pBg.setStrokeWidth(14f);
        pBg.setColor(bg);
        RectF oval = new RectF(cx - r, cy - r, cx + r, cy + r);
        c.drawArc(oval, 0, 360, false, pBg);

        Paint pFg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pFg.setStyle(Paint.Style.STROKE);
        pFg.setStrokeWidth(14f);
        pFg.setStrokeCap(Paint.Cap.ROUND);
        pFg.setColor(fg);
        c.drawArc(oval, -90, (Math.max(0, Math.min(100, pct)) / 100f) * 360f, false, pFg);

        Paint num = new Paint(textP);
        num.setTextSize(28f);
        num.setTextAlign(Paint.Align.CENTER);
        c.drawText(pct + "%", cx, cy + 10, num);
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

    private static void drawWeekDots(Canvas c, String json, float startX, float cy, int gold, int sage, int bg, Paint lblP) {
        try {
            JSONArray arr = new JSONArray(json);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int i = 0; i < 7; i++) {
                int v = i < arr.length() ? arr.getInt(i) : 0;
                p.setColor(v >= 100 ? gold : v > 0 ? sage : bg);
                float cx = startX + 24 + i * 60;
                c.drawCircle(cx, cy, 19, p);
                lblP.setTextAlign(Paint.Align.CENTER);
                c.drawText(v + "%", cx, cy + 44, lblP);
            }
        } catch (Exception ignored) {}
    }

    private static void drawSparkBars(Canvas c, String json, float startX, float bottomY, int gold, int sage, int bg) {
        try {
            JSONArray arr = new JSONArray(json);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int i = 0; i < 7; i++) {
                int v = i < arr.length() ? arr.getInt(i) : 0;
                float barH = Math.max(14f, (Math.min(100, v) / 100f) * 110f);
                float x = startX + i * 60;
                p.setColor(v >= 100 ? gold : v > 0 ? sage : bg);
                c.drawRoundRect(new RectF(x, bottomY - barH, x + 36, bottomY), 8, 8, p);
            }
        } catch (Exception ignored) {}
    }

    private static String ellipsize(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max - 1) + "…";
    }
}