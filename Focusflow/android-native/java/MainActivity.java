
package com.focusflow.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FocusFlowNativePlugin.class);
        super.onCreate(savedInstanceState);
        handleIntentExtras(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntentExtras(intent);
    }

    private void handleIntentExtras(Intent intent) {
        if (intent == null || getBridge() == null) return;

        String taskId = intent.getStringExtra("completedTaskId");
        if (taskId != null && !taskId.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-task-complete", "{ \"taskId\": \"" + taskId.replace("\"", "") + "\" }");
        }

        String ffAction = intent.getStringExtra("ffAction");
        if (ffAction != null && !ffAction.isEmpty()) {
            getBridge().triggerWindowJSEvent("ff-native-action", "{ \"action\": \"" + ffAction.replace("\"", "") + "\" }");
        }
    }
}
