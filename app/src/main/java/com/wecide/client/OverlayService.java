package com.wecide.client;

import android.app.Service;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class OverlayService extends Service {
    private WindowManager wm;
    private View panel;
    private WindowManager.LayoutParams params;
    @Override public void onCreate() {
        super.onCreate();
        wm = (WindowManager)getSystemService(WINDOW_SERVICE);
        LinearLayout box = new LinearLayout(this); box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(10, 8, 10, 8); box.setBackgroundColor(Color.rgb(38, 22, 52));
        Button trigger = new Button(this); trigger.setText("B"); trigger.setTextSize(20);
        trigger.setTypeface(Typeface.DEFAULT, Typeface.BOLD); trigger.setTextColor(Color.WHITE);
        trigger.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(135, 67, 205)));
        TextView title = new TextView(this); title.setText("WECIDE MENU"); title.setTextColor(Color.WHITE); title.setPadding(8,8,8,8);
        Button close = new Button(this); close.setText("Скрыть"); close.setAllCaps(false);
        close.setOnClickListener(v -> { if(panel!=null){wm.removeView(panel);panel=null;} stopSelf(); });
        trigger.setOnClickListener(v -> { title.setVisibility(title.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE); close.setVisibility(close.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE); });
        box.addView(trigger); box.addView(title); box.addView(close); panel=box;
        params = new WindowManager.LayoutParams(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT);
        params.gravity=Gravity.TOP|Gravity.RIGHT; params.x=24; params.y=180;
        trigger.setOnTouchListener(new View.OnTouchListener(){float sx,sy;int ox,oy;long down;
            public boolean onTouch(View v,MotionEvent e){
                if(e.getAction()==MotionEvent.ACTION_DOWN){sx=e.getRawX();sy=e.getRawY();ox=params.x;oy=params.y;down=System.currentTimeMillis();return true;}
                if(e.getAction()==MotionEvent.ACTION_MOVE){params.x=ox+(int)(sx-e.getRawX());params.y=oy+(int)(e.getRawY()-sy);wm.updateViewLayout(panel,params);return true;}
                if(e.getAction()==MotionEvent.ACTION_UP){if(System.currentTimeMillis()-down<180 && Math.abs(e.getRawX()-sx)<8 && Math.abs(e.getRawY()-sy)<8){title.setVisibility(title.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE);close.setVisibility(close.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE);}return true;}return true;
            }});
        wm.addView(panel,params);
    }
    @Override public void onDestroy(){super.onDestroy();if(panel!=null){wm.removeView(panel);panel=null;}}
    @Override public IBinder onBind(Intent intent){return null;}
}
