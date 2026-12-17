package com.nexora.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

public class NexoraWidgetDockProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        NexoraWidgetHelper.updateWidgets(c, m, ids, NexoraWidgetHelper.TYPE_DOCK);
    }
}
