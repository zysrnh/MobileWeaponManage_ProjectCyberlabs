package id.co.cyberlabs.armorysync.armorysync_mobile

import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import androidx.core.content.ContextCompat
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channelName = "id.co.cyberlabs.armorysync/monitor"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        NotificationMonitorService.ensureChannels(this)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName).setMethodCallHandler { call, result ->
            when (call.method) {
                "startMonitor" -> {
                    val token = call.argument<String>("token") ?: ""
                    val baseUrl = call.argument<String>("baseUrl") ?: "https://armorymanagement.cyberlabs.co.id/api"
                    val lastId = call.argument<Int>("lastId") ?: 0
                    val soundEnabled = call.argument<Boolean>("soundEnabled") ?: true

                    val prefs = getSharedPreferences(NotificationMonitorService.PREFS_NAME, Context.MODE_PRIVATE)
                    prefs.edit()
                        .putString(NotificationMonitorService.KEY_TOKEN, token)
                        .putString(NotificationMonitorService.KEY_BASE_URL, baseUrl)
                        .putInt(NotificationMonitorService.KEY_LAST_ID, if (lastId > 0) lastId else prefs.getInt(NotificationMonitorService.KEY_LAST_ID, 0))
                        .putBoolean(NotificationMonitorService.KEY_SOUND, soundEnabled)
                        .putBoolean(NotificationMonitorService.KEY_ACTIVE, token.isNotEmpty())
                        .apply()

                    val intent = Intent(this, NotificationMonitorService::class.java)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        ContextCompat.startForegroundService(this, intent)
                    } else {
                        startService(intent)
                    }
                    result.success(true)
                }
                "stopMonitor" -> {
                    val prefs = getSharedPreferences(NotificationMonitorService.PREFS_NAME, Context.MODE_PRIVATE)
                    prefs.edit().putBoolean(NotificationMonitorService.KEY_ACTIVE, false).remove(NotificationMonitorService.KEY_TOKEN).apply()
                    stopService(Intent(this, NotificationMonitorService::class.java))
                    result.success(true)
                }
                "setSoundEnabled" -> {
                    val enabled = call.argument<Boolean>("soundEnabled") ?: true
                    val prefs = getSharedPreferences(NotificationMonitorService.PREFS_NAME, Context.MODE_PRIVATE)
                    prefs.edit().putBoolean(NotificationMonitorService.KEY_SOUND, enabled).apply()
                    result.success(true)
                }
                "updateLastSeenId" -> {
                    val lastId = call.argument<Int>("lastId") ?: 0
                    val prefs = getSharedPreferences(NotificationMonitorService.PREFS_NAME, Context.MODE_PRIVATE)
                    val cur = prefs.getInt(NotificationMonitorService.KEY_LAST_ID, 0)
                    if (lastId > cur) {
                        prefs.edit().putInt(NotificationMonitorService.KEY_LAST_ID, lastId).apply()
                    }
                    result.success(true)
                }
                "playAlertSound" -> {
                    playRawAlertSound()
                    result.success(true)
                }
                else -> result.notImplemented()
            }
        }
    }

    private fun playRawAlertSound() {
        try {
            val mp = MediaPlayer()
            val afd = resources.openRawResourceFd(R.raw.armory_alert) ?: return
            mp.setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
            )
            mp.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
            afd.close()
            mp.setOnCompletionListener { player ->
                player.release()
            }
            mp.prepare()
            mp.start()
        } catch (_: Throwable) {
            // Fallback silent
        }
    }
}
