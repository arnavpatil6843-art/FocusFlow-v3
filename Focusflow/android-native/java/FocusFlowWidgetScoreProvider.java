package com.focusflow.app;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
public class FocusFlowWidgetScoreProvider extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        FocusFlowWidgetHelper.updateWidgets(c, m, ids, FocusFlowWidgetHelper.TYPE_SCORE);
    }
}