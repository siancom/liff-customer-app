package com.irisnatures.samui;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        createIrisNotificationChannel();
    }

    private void createIrisNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;

            Uri soundUri = Uri.parse(
                ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + getPackageName() + "/" + R.raw.iris_notif
            );
            AudioAttributes audioAttrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();

            NotificationChannel channel = new NotificationChannel(
                "iris_notifications",
                "การแจ้งเตือน IRIS เกาะสมุย",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("แจ้งเตือนสถานะคำสั่งซื้อ คิวนัดหมาย แชท และโปรโมชั่น VIP พร้อมเสียงไอริส");
            channel.setSound(soundUri, audioAttrs);
            channel.enableVibration(true);
            manager.createNotificationChannel(channel);
        }
    }
}
