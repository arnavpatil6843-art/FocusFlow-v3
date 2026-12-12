
package com.focusflow.app;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

import androidx.core.content.ContextCompat;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class FocusFlowAccessibilityService extends AccessibilityService {
    private long lastTriggerMs = 0;

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getPackageName() == null) return;
        String pkg = event.getPackageName().toString();
        if (pkg.equals(getPackageName()) || pkg.equals("com.android.systemui")) return;
        if (pkg.toLowerCase(Locale.ROOT).contains("inputmethod") || pkg.toLowerCase(Locale.ROOT).contains("gboard")) return;

        SharedPreferences sp = getSharedPreferences(FocusFlowNativePlugin.SHIELD_PREFS, MODE_PRIVATE);
        if (!sp.getBoolean("active", false)) return;

        boolean appBlock = sp.getBoolean("appBlock", false);
        boolean webBlock = sp.getBoolean("webBlock", false);
        Set<String> blockedPkgs = sp.getStringSet("blockedPackages", new HashSet<>());
        Set<String> blockedWebs = sp.getStringSet("blockedWebsites", new HashSet<>());
        String warning = sp.getString("warningMessage", "Stay aligned with your focus session.");

        String appLabel = pkg;
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo ai = pm.getApplicationInfo(pkg, 0);
            appLabel = pm.getApplicationLabel(ai).toString();
        } catch (Exception ignored) {}

        if (appBlock && blockedPkgs != null && !blockedPkgs.isEmpty()) {
            String hay = (pkg + " " + appLabel).toLowerCase(Locale.ROOT);
            for (String term : blockedPkgs) {
                String t = term.trim().toLowerCase(Locale.ROOT);
                if (!t.isEmpty() && (pkg.equalsIgnoreCase(t) || hay.contains(t))) {
                    triggerBlock(appLabel, warning, sp);
                    return;
                }
            }
        }

        if (webBlock && blockedWebs != null && !blockedWebs.isEmpty() && isBrowserPackage(pkg)) {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root != null) {
                String urlText = findUrlBarText(root);
                if (urlText != null) {
                    String lowerUrl = urlText.toLowerCase(Locale.ROOT);
                    for (String site : blockedWebs) {
                        String clean = site.trim().toLowerCase(Locale.ROOT).replace("https://", "").replace("http://", "");
                        if (!clean.isEmpty() && lowerUrl.contains(clean)) {
                            triggerBlock(clean, warning, sp);
                            return;
                        }
                    }
                }
            }
        }
    }

    private boolean isBrowserPackage(String pkg) {
        String p = pkg.toLowerCase(Locale.ROOT);
        return p.contains("chrome") || p.contains("browser") || p.contains("firefox") || p.contains("brave") || p.contains("edge") || p.contains("opera") || p.contains("duckduckgo");
    }

    private String findUrlBarText(AccessibilityNodeInfo root) {
        String[] urlIds = new String[]{
            "com.android.chrome:id/url_bar",
            "com.sec.android.app.sbrowser:id/location_bar_edit_text",
            "com.brave.browser:id/url_bar",
            "org.mozilla.firefox:id/mozac_browser_toolbar_url_view"
        };
        for (String id : urlIds) {
            List<AccessibilityNodeInfo> nodes = root.findAccessibilityNodeInfosByViewId(id);
            if (nodes != null && !nodes.isEmpty() && nodes.get(0).getText() != null) {
                return nodes.get(0).getText().toString();
            }
        }
        return null;
    }

    private void triggerBlock(String targetName, String warningMessage, SharedPreferences sp) {
        long now = System.currentTimeMillis();
        if (now - lastTriggerMs < 1400) return;
        lastTriggerMs = now;

        sp.edit().putInt("blockedCount", sp.getInt("blockedCount", 0) + 1).apply();
        performGlobalAction(GLOBAL_ACTION_HOME);

        Intent svc = new Intent(this, FocusFlowBlockerService.class);
        svc.setAction(FocusFlowBlockerService.ACTION_SHOW_SHIELD);
        svc.putExtra("blockedAppName", targetName);
        svc.putExtra("warningMessage", warningMessage);
        svc.putExtra("strictExit", sp.getBoolean("strictExit", false));
        ContextCompat.startForegroundService(this, svc);
    }

    @Override
    public void onInterrupt() {}
}
