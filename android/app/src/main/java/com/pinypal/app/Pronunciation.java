package com.pinypal.app;

import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

@CapacitorPlugin(name = "Pronunciation")
public class Pronunciation extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private TextToSpeech engine;
    private PluginCall active;
    private boolean ready;
    private final Runnable timeout = () -> finish("Speech timed out");

    @PluginMethod
    public void speak(PluginCall call) {
        main.post(() -> {
            cancel();
            active = call;
            main.postDelayed(timeout, 30000);
            if (engine == null) {
                engine = new TextToSpeech(getContext(), status -> main.post(() -> initialize(status)));
            } else if (ready) {
                play();
            }
        });
    }

    private void initialize(int status) {
        if (engine == null) return;
        if (status != TextToSpeech.SUCCESS) {
            engine.shutdown();
            engine = null;
            finish("Android speech engine unavailable");
            return;
        }
        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {}
            @Override public void onDone(String id) { complete(id, null); }
            @Override public void onError(String id) { complete(id, "Unable to speak"); }

            private void complete(String id, String error) {
                main.post(() -> {
                    if (active != null && active.getCallbackId().equals(id)) finish(error);
                });
            }
        });
        ready = true;
        if (active != null) play();
    }

    private void play() {
        Locale language = Locale.forLanguageTag(active.getString("lang", "zh-CN"));
        if (engine.setLanguage(language) < 0) {
            finish("Voice unavailable");
            return;
        }
        engine.setSpeechRate(active.getFloat("rate", 0.9f));
        int result = engine.speak(active.getString("text", ""), TextToSpeech.QUEUE_FLUSH,
            null, active.getCallbackId());
        if (result == TextToSpeech.ERROR) finish("Unable to speak");
    }

    private void finish(String error) {
        main.removeCallbacks(timeout);
        if (active == null) return;
        if (error == null) active.resolve();
        else active.reject(error);
        active = null;
    }

    private void cancel() {
        if (ready) engine.stop();
        finish(null);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        main.post(() -> {
            cancel();
            call.resolve();
        });
    }

    @Override protected void handleOnPause() {
        cancel();
    }

    @Override protected void handleOnDestroy() {
        cancel();
        if (engine != null) engine.shutdown();
        engine = null;
        ready = false;
    }
}
