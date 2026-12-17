package com.nexora.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NexoraNativePlugin.class);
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
        String nxAction = intent.getStringExtra("nxAction");
        if (nxAction == null || nxAction.isEmpty()) {
            nxAction = intent.getStringExtra("ffAction");
        }

        if (isColdStart) {
            NexoraNativePlugin.setPendingLaunch(nxAction, taskId);
            return;
        }

        if (getBridge() == null) return;

        if (taskId != null && !taskId.isEmpty()) {
            getBridge().triggerWindowJSEvent("nx-native-task-complete", "{ \"taskId\": " + JSONObject.quote(taskId) + " }");
        }

        if (nxAction != null && !nxAction.isEmpty()) {
            getBridge().triggerWindowJSEvent("nx-native-action", "{ \"action\": " + JSONObject.quote(nxAction) + " }");
        }
    }
}
