package com.wecide.client;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    private int purple = Color.rgb(174, 104, 255);
    private TextView status;
    private LinearLayout root;
    private TextView label(String text, int size) {
        TextView v = new TextView(this); v.setText(text); v.setTextColor(Color.WHITE);
        v.setTextSize(size); v.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        v.setPadding(4, 12, 4, 12); return v;
    }
    private Button button(String text, Runnable action) {
        Button b = new Button(this); b.setText(text); b.setTextColor(Color.WHITE);
        b.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(91, 48, 137)));
        b.setAllCaps(false); b.setOnClickListener(v -> action.run()); return b;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(24, 32, 24, 24); root.setBackgroundColor(Color.rgb(17, 14, 22));
        root.addView(label("WECIDE  B", 30));
        root.addView(label("BEDROCK COMPANION • ANDROID", 12));
        root.addView(label("Плавающее меню поверх Minecraft", 18));
        root.addView(button("Разрешить отображение поверх окон", () -> {
            Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()));
            startActivity(i);
        }));
        root.addView(button("Запустить плавающую кнопку B", () -> startOverlay()));
        root.addView(button("Остановить плавающее меню", () -> {
            stopService(new Intent(this, OverlayService.class)); update("Оверлей остановлен");
        }));
        root.addView(button("Открыть веб-интерфейс WECIDE", () -> {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://ormorsjorh-code.github.io/Wecide/")));
        }));
        status = label("Статус: готов", 14); root.addView(status);
        setContentView(root);
    }
    private void startOverlay() {
        if (!Settings.canDrawOverlays(this)) { update("Сначала разреши отображение поверх окон."); return; }
        startService(new Intent(this, OverlayService.class)); update("Плавающая кнопка запущена.");
    }
    private void update(String s) { status.setText("Статус: " + s); }
}
