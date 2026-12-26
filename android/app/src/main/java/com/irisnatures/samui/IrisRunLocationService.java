package com.irisnatures.samui;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;

public class IrisRunLocationService extends Service implements LocationListener {

    public static final String CHANNEL_ID = "iris_run_tracking";
    public static final int NOTIF_ID = 9410;

    public static final String ACTION_START = "IRIS_RUN_START";
    public static final String ACTION_PAUSE = "IRIS_RUN_PAUSE";
    public static final String ACTION_RESUME = "IRIS_RUN_RESUME";
    public static final String ACTION_STOP = "IRIS_RUN_STOP";

    public static volatile boolean isTracking = false;
    public static volatile boolean isPaused = false;
    public static volatile double maxSpeedKmh = 25.0;
    public static volatile double distanceKm = 0.0;
    public static volatile double currentSpeedKmh = 0.0;
    public static volatile boolean speedWarning = false;
    public static volatile long accumSec = 0;
    public static volatile long segmentStartMs = 0;
    private static Location lastLocation = null;

    public interface UpdateCallback {
        void onUpdate();
    }

    public static volatile UpdateCallback updateCallback = null;
    private LocationManager locationManager;

    public static long getTotalElapsedSec() {
        long total = accumSec;
        if (isTracking && !isPaused && segmentStartMs > 0) {
            total += Math.max(0, (System.currentTimeMillis() - segmentStartMs) / 1000L);
        }
        return total;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
        locationManager = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                "จับระยะแคมเปญวิ่งเอาหน้า IRIS",
                NotificationManager.IMPORTANCE_LOW
            );
            ch.setDescription("แสดงสถานะขณะจับระยะทางวิ่ง GPS เบื้องหลัง");
            nm.createNotificationChannel(ch);
        }
    }

    private Notification buildNotification() {
        Intent launch = new Intent(this, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
            ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
            : PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent pi = PendingIntent.getActivity(this, 0, launch, flags);

        String title = isPaused ? "⏸ พักการจับระยะวิ่งเอาหน้า IRIS" : "🏃‍♀️ กำลังจับระยะวิ่งเอาหน้า IRIS";
        String body = String.format("ระยะสะสม %.2f กม. (แตะเพื่อเปิดแอป)", distanceKm);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(body)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(pi)
            .build();
    }

    private void updateNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTIF_ID, buildNotification());
    }

    private void startLocationUpdates() {
        if (locationManager == null) return;
        try {
            if (locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                locationManager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1500L, 3f, this);
            }
            if (locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                locationManager.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 3000L, 5f, this);
            }
        } catch (SecurityException ignored) {
        }
    }

    private void stopLocationUpdates() {
        if (locationManager != null) {
            try {
                locationManager.removeUpdates(this);
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;

        if (ACTION_STOP.equals(action)) {
            stopLocationUpdates();
            isTracking = false;
            isPaused = false;
            lastLocation = null;
            accumSec = 0;
            segmentStartMs = 0;
            distanceKm = 0.0;
            currentSpeedKmh = 0.0;
            speedWarning = false;
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }

        if (ACTION_PAUSE.equals(action)) {
            if (isTracking && !isPaused && segmentStartMs > 0) {
                accumSec += Math.max(0, (System.currentTimeMillis() - segmentStartMs) / 1000L);
                segmentStartMs = 0;
            }
            isPaused = true;
            lastLocation = null;
            updateNotification();
            if (updateCallback != null) updateCallback.onUpdate();
            return START_STICKY;
        }

        if (ACTION_RESUME.equals(action)) {
            isPaused = false;
            segmentStartMs = System.currentTimeMillis();
            lastLocation = null;
            startLocationUpdates();
            updateNotification();
            if (updateCallback != null) updateCallback.onUpdate();
            return START_STICKY;
        }

        // ACTION_START
        if (intent != null) {
            maxSpeedKmh = intent.getDoubleExtra("maxSpeedKmh", 25.0);
            boolean reset = intent.getBooleanExtra("reset", false);
            if (reset || !isTracking) {
                distanceKm = intent.getDoubleExtra("initialDistanceKm", 0.0);
                accumSec = intent.getLongExtra("initialElapsedSec", 0L);
                lastLocation = null;
                speedWarning = false;
                currentSpeedKmh = 0.0;
            }
        }
        isTracking = true;
        isPaused = false;
        segmentStartMs = System.currentTimeMillis();

        Notification notif = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
        } else {
            startForeground(NOTIF_ID, notif);
        }

        startLocationUpdates();
        if (updateCallback != null) updateCallback.onUpdate();
        return START_STICKY;
    }

    @Override
    public void onLocationChanged(Location loc) {
        if (!isTracking || isPaused || loc == null) return;
        if (loc.hasAccuracy() && loc.getAccuracy() > 55f) return;

        if (lastLocation != null) {
            double dtSec = Math.max(0.5, (loc.getTime() - lastLocation.getTime()) / 1000.0);
            double deltaMeters = lastLocation.distanceTo(loc);
            double deltaKm = deltaMeters / 1000.0;
            double calcKmh = loc.hasSpeed() && loc.getSpeed() >= 0
                ? loc.getSpeed() * 3.6
                : (deltaKm / dtSec) * 3600.0;
            currentSpeedKmh = calcKmh;

            if (calcKmh > maxSpeedKmh || deltaKm > 0.35) {
                speedWarning = true;
                lastLocation = loc;
                if (updateCallback != null) updateCallback.onUpdate();
                return;
            }
            speedWarning = false;
            if (deltaMeters >= 4.0) {
                distanceKm += deltaKm;
                lastLocation = loc;
                updateNotification();
                if (updateCallback != null) updateCallback.onUpdate();
            }
        } else {
            lastLocation = loc;
        }
    }

    @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
    @Override public void onProviderEnabled(String provider) {}
    @Override public void onProviderDisabled(String provider) {}

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        stopLocationUpdates();
        super.onDestroy();
    }
}
