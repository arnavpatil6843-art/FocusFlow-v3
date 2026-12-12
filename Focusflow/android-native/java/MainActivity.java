package com.focusflow.app;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FocusFlowNativePlugin.class);
        super.onCreate(savedInstanceState);
        handleIntentExtras(getIntent(), true);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript(
                        "(function(){ return (window.FF && window.FF.Navigation && window.FF.Navigation.handleBackAction) ? window.FF.Navigation.handleBackAction() : false; })()",
                        value -> {
                            if (!"true".equals(value)) {
                                setEnabled(false);
                                getOnBackPressedDispatcher().onBackPressed();
                                setEnabled(true);
                            }
                        }
                    );
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                }
            }
        });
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
            FocusFlowNativePlugin.setPendingLaunch(ffAction, taskId);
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
