package com.focusflow.app;

import android.content.Intent;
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

        if (isColdStart) {
            // Passing empty strings for the legacy Spotify parameters to maintain Java method signatures
            FocusFlowNativePlugin.setPendingLaunch(ffAction, taskId, "", "");
            return;
        }

        if (getBridge() == null) return;
        
        if (taskId != null && !taskId.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-task-complete", "{ \"taskId\": \"" + taskId.replace("\"", "") + "\" }");
        }
        
        if (ffAction != null && !ffAction.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-action", "{ \"action\": \"" + ffAction.replace("\"", "") + "\" }");
        }
    }
}