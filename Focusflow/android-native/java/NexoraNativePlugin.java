package com.focusflow.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Updated to register the new Nexora class
        registerPlugin(NexoraNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
