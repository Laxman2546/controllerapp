package com.volumecontroller.poweraccessibility

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.content.IntentFilter
import android.view.accessibility.AccessibilityEvent
import android.content.BroadcastReceiver

class PowerAccessibilityService : AccessibilityService() {

    private val powerButtonReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: android.content.Context, intent: Intent) {
            if (intent.action == "com.volumecontroller.poweraccessibility.SHOW_POWER_DIALOG") {
                performGlobalAction(GLOBAL_ACTION_POWER_DIALOG)
            }
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Not needed for this implementation
    }

    override fun onInterrupt() {
        // Not needed for this implementation
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        val filter = IntentFilter("com.volumecontroller.poweraccessibility.SHOW_POWER_DIALOG")
        registerReceiver(powerButtonReceiver, filter)
    }

    override fun onUnbind(intent: Intent?): Boolean {
        unregisterReceiver(powerButtonReceiver)
        return super.onUnbind(intent)
    }
}
