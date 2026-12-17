package com.nexora.app;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private boolean doubleBackToExitPressedOnce = false;
    private final Handler backHandler = new Handler(Looper.getMainLooper());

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

    @Override
    public void onBackPressed() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().triggerWindowJSEvent("nx-hardware-back-pressed", "{}");
            // Safety timeout: If JS doesn't consume back event within 350ms, handle double-back natively
            backHandler.postDelayed(() -> {
                if (doubleBackToExitPressedOnce) {
                    finish();
                }
            }, 350);
        } else {
            handleNativeDoubleBack();
        }
    }

    public void handleNativeDoubleBack() {
        if (doubleBackToExitPressedOnce) {
            finish();
            return;
        }
        this.doubleBackToExitPressedOnce = true;
        Toast.makeText(this, "Press back again to exit Nexora", Toast.LENGTH_SHORT).show();
        backHandler.postDelayed(() -> doubleBackToExitPressedOnce = false, 2000);
    }
}
