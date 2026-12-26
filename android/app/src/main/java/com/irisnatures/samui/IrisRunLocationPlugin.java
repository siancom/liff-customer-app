package com.irisnatures.samui;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "IrisRunLocation",
    permissions = {
        @Permission(
            alias = "location",
            strings = {
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            }
        )
    }
)
public class IrisRunLocationPlugin extends Plugin {

    @Override
    public void load() {
        super.load();
        IrisRunLocationService.updateCallback = () -> notifyListeners("locationUpdate", buildStats());
    }

    private JSObject buildStats() {
        JSObject obj = new JSObject();
        obj.put("isTracking", IrisRunLocationService.isTracking);
        obj.put("isPaused", IrisRunLocationService.isPaused);
        obj.put("distanceKm", Math.round(IrisRunLocationService.distanceKm * 1000.0) / 1000.0);
        obj.put("elapsedSec", IrisRunLocationService.getTotalElapsedSec());
        obj.put("speedKmh", Math.round(IrisRunLocationService.currentSpeedKmh * 10.0) / 10.0);
        obj.put("speedWarning", IrisRunLocationService.speedWarning);
        return obj;
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("location") != PermissionState.GRANTED) {
            requestPermissionForAlias("location", call, "locationPermsCallback");
            return;
        }
        startForegroundServiceNow(call);
    }

    @PermissionCallback
    private void locationPermsCallback(PluginCall call) {
        if (getPermissionState("location") == PermissionState.GRANTED) {
            startForegroundServiceNow(call);
        } else {
            call.reject("กรุณาอนุญาตการเข้าถึงตำแหน่ง (Location) เพื่อจับระยะทางวิ่งค่ะ");
        }
    }

    private void startForegroundServiceNow(PluginCall call) {
        Intent intent = new Intent(getContext(), IrisRunLocationService.class);
        intent.setAction(IrisRunLocationService.ACTION_START);
        intent.putExtra("maxSpeedKmh", call.getDouble("maxSpeedKmh", 25.0));
        intent.putExtra("reset", call.getBoolean("reset", false));
        intent.putExtra("initialDistanceKm", call.getDouble("initialDistanceKm", 0.0));
        intent.putExtra("initialElapsedSec", (long) call.getInt("initialElapsedSec", 0));

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            ContextCompat.startForegroundService(getContext(), intent);
        } else {
            getContext().startService(intent);
        }
        call.resolve(buildStats());
    }

    @PluginMethod
    public void pause(PluginCall call) {
        Intent intent = new Intent(getContext(), IrisRunLocationService.class);
        intent.setAction(IrisRunLocationService.ACTION_PAUSE);
        getContext().startService(intent);
        call.resolve(buildStats());
    }

    @PluginMethod
    public void resume(PluginCall call) {
        Intent intent = new Intent(getContext(), IrisRunLocationService.class);
        intent.setAction(IrisRunLocationService.ACTION_RESUME);
        getContext().startService(intent);
        call.resolve(buildStats());
    }

    @PluginMethod
    public void stop(PluginCall call) {
        JSObject finalStats = buildStats();
        Intent intent = new Intent(getContext(), IrisRunLocationService.class);
        intent.setAction(IrisRunLocationService.ACTION_STOP);
        getContext().startService(intent);
        call.resolve(finalStats);
    }

    @PluginMethod
    public void getStats(PluginCall call) {
        call.resolve(buildStats());
    }
}
