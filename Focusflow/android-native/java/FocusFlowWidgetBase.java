package com.focusflow.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

public abstract class FocusFlowWidgetBase extends AppWidgetProvider {
    protected abstract int getWidgetType();

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        FocusFlowWidgetHelper.updateWidgets(context, appWidgetManager, appWidgetIds, getWidgetType());
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager appWidgetManager, int appWidgetId, Bundle newOptions) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        FocusFlowWidgetHelper.updateWidgets(context, appWidgetManager, new int[]{ appWidgetId }, getWidgetType());
    }
}
