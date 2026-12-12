package com.focusflow.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FocusFlowNativePlugin.class);
        super.onCreate(savedInstanceState);
        handleIntentExtras(getIntent(), true);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntentExtras(intent, false);
    }

    private void handleIntentExtras(Intent intent, boolean isColdStart) {
        if (intent == null) return;
        String taskId = intent.getStringExtra("completedTaskId");
        String ffAction = intent.getStringExtra("ffAction");

        Uri data = intent.getData();
        String spCode = "";
        String spErr = "";
        if (data != null && "focusflow".equals(data.getScheme()) && "spotify-callback".equals(data.getHost())) {
            spCode = data.getQueryParameter("code");
            spErr = data.getQueryParameter("error");
            if (spCode == null) spCode = "";
            if (spErr == null) spErr = "";
        }

        if (isColdStart) {
            FocusFlowNativePlugin.setPendingLaunch(ffAction, taskId, spCode, spErr);
            return;
        }

        if (getBridge() == null) return;
        if (taskId != null && !taskId.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-task-complete", "{ \"taskId\": \"" + taskId.replace("\"", "") + "\" }");
        }
        if (ffAction != null && !ffAction.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-action", "{ \"action\": \"" + ffAction.replace("\"", "") + "\" }");
        }
        if (!spCode.isEmpty() || !spErr.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-spotify-code", "{ \"code\": \"" + spCode.replace("\"", "") + "\", \"error\": \"" + spErr.replace("\"", "") + "\" }");
        }
    }
}
