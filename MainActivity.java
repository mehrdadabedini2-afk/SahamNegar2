
package com.bourseyar.app;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.widget.*;

public class MainActivity extends Activity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(24, 30, 24, 24);
        layout.setBackgroundColor(Color.rgb(15, 25, 40));

        TextView title = new TextView(this);
        title.setText("بورس‌یار هوشمند");
        title.setTextSize(28);
        title.setTextColor(Color.WHITE);
        title.setGravity(Gravity.CENTER);
        layout.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText("\nتحلیل هوشمند بورس ایران");
        subtitle.setTextSize(18);
        subtitle.setTextColor(Color.GREEN);
        subtitle.setGravity(Gravity.CENTER);
        layout.addView(subtitle);

        TextView capital = new TextView(this);
        capital.setText("\nسرمایه معاملاتی: ۱۰۰ میلیون تومان");
        capital.setTextSize(18);
        capital.setTextColor(Color.WHITE);
        layout.addView(capital);

        Button analyze = new Button(this);
        analyze.setText("شروع تحلیل بازار");
        layout.addView(analyze);

        TextView result = new TextView(this);
        result.setTextColor(Color.WHITE);
        result.setTextSize(17);
        result.setText("\nآماده تحلیل نمادهای بورس ایران");
        layout.addView(result);

        analyze.setOnClickListener(v ->
            result.setText("برای تحلیل زنده بازار، اتصال به داده‌های بورس لازم است.")
        );

        setContentView(layout);
    }
}
