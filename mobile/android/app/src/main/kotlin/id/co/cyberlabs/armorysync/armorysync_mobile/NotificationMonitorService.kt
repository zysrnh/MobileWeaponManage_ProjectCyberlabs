package id.co.cyberlabs.armorysync.armorysync_mobile

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.TimeUnit

class NotificationMonitorService : Service() {

    companion object {
        const val PREFS_NAME = "armory_monitor_prefs"
        const val KEY_TOKEN = "auth_token"
        const val KEY_BASE_URL = "base_url"
        const val KEY_LAST_ID = "last_history_id"
        const val KEY_SOUND = "sound_enabled"
        const val KEY_ACTIVE = "monitor_active"

        const val STATUS_CHANNEL_ID = "armory_bg_status_v1"
        const val ALERT_CHANNEL_ID = "armory_tx_alert_v2"
        const val STATUS_NOTIF_ID = 9001

        fun ensureChannels(context: Context) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val statusChannel = NotificationChannel(
                STATUS_CHANNEL_ID,
                "Pemantauan Latar Belakang",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Menjaga notifikasi real-time ArmorySync tetap aktif di latar belakang."
                setSound(null, null)
                enableVibration(false)
            }
            manager.createNotificationChannel(statusChannel)

            val soundUri = Uri.parse("android.resource://${context.packageName}/${R.raw.armory_alert}")
            val audioAttrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            val alertChannel = NotificationChannel(
                ALERT_CHANNEL_ID,
                "Notifikasi Transaksi Senjata",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifikasi bersuara real-time untuk keluar masuk senjata."
                setSound(soundUri, audioAttrs)
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 220, 120, 220)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            }
            manager.createNotificationChannel(alertChannel)
        }
    }

    private var executor: ScheduledExecutorService? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        ensureChannels(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ensureChannels(this)
        val ongoing = buildStatusNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(STATUS_NOTIF_ID, ongoing, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        } else {
            startForeground(STATUS_NOTIF_ID, ongoing)
        }
        startPollingLoop()
        return START_STICKY
    }

    override fun onDestroy() {
        executor?.shutdownNow()
        executor = null
        super.onDestroy()
    }

    private fun buildStatusNotification(): Notification {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pi = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, STATUS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_armorysync)
            .setContentTitle("ArmorySync v1.1.0 Aktif")
            .setContentText("Pemantauan transaksi real-time berjalan di latar belakang")
            .setOngoing(true)
            .setSilent(true)
            .setContentIntent(pi)
            .build()
    }

    private fun startPollingLoop() {
        if (executor != null && executor?.isShutdown == false) return
        executor = Executors.newSingleThreadScheduledExecutor()
        executor?.scheduleWithFixedDelay({
            pollFeedSafely()
        }, 2, 7, TimeUnit.SECONDS)
    }

    private fun pollFeedSafely() {
        try {
            val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val active = prefs.getBoolean(KEY_ACTIVE, false)
            val token = prefs.getString(KEY_TOKEN, null)
            val baseUrl = prefs.getString(KEY_BASE_URL, "https://armorymanagement.cyberlabs.co.id/api")
                ?: "https://armorymanagement.cyberlabs.co.id/api"
            if (!active || token.isNullOrBlank()) return

            val lastId = prefs.getInt(KEY_LAST_ID, 0)
            val soundEnabled = prefs.getBoolean(KEY_SOUND, true)

            val url = URL("$baseUrl/notifications/feed?after_id=$lastId")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8000
                readTimeout = 8000
                setRequestProperty("Accept", "application/json")
                setRequestProperty("Authorization", "Bearer $token")
            }

            val status = conn.responseCode
            if (status in 200..299) {
                val body = BufferedReader(InputStreamReader(conn.inputStream)).use { it.readText() }
                val json = JSONObject(body)
                val latestId = json.optInt("latest_id", lastId)
                if (latestId > lastId) {
                    prefs.edit().putInt(KEY_LAST_ID, latestId).apply()
                }
                val alerts = json.optJSONArray("alerts")
                if (alerts != null && alerts.length() > 0) {
                    for (i in 0 until alerts.length()) {
                        val item = alerts.getJSONObject(i)
                        val id = item.optInt("id", (System.currentTimeMillis() % 100000).toInt())
                        val title = item.optString("title", "ArmorySync • Transaksi")
                        val message = item.optString("message", "")
                        fireAlertNotification(id, title, message, soundEnabled)
                    }
                }
            }
            conn.disconnect()
        } catch (_: Throwable) {
            // Silent retry next cycle
        }
    }

    private fun fireAlertNotification(id: Int, title: String, message: String, soundEnabled: Boolean) {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pi = PendingIntent.getActivity(
            this,
            id,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(this, ALERT_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_armorysync)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)
            .setContentIntent(pi)

        if (!soundEnabled) {
            builder.setSilent(true)
        } else {
            val soundUri = Uri.parse("android.resource://$packageName/${R.raw.armory_alert}")
            builder.setSound(soundUri)
            builder.setVibrate(longArrayOf(0, 220, 120, 220))
        }

        manager.notify(id, builder.build())
    }
}
