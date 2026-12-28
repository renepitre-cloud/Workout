package com.rpautomation.workout;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int SAVE = 1, OPEN = 2, PICK = 3, MAX = 5 * 1024 * 1024;
    private WebView web;
    private String pending;
    private ValueCallback<Uri[]> chooser;

    /** Called from the app's own page only: the WebView never loads anything outside android_asset. */
    private class Bridge {
        @JavascriptInterface public void save(final String name, final String text) {
            runOnUiThread(new Runnable() { public void run() {
                pending = text;
                pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
            } });
        }
        @JavascriptInterface public void open() {
            runOnUiThread(new Runnable() { public void run() { pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), OPEN); } });
        }
    }

    private void pick(Intent i, int code) {
        try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), code); }
        catch (Exception e) { Toast.makeText(this, "No file app found on this phone", Toast.LENGTH_LONG).show(); }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK) {
            Uri[] out = null;
            if (res == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    out = new Uri[data.getClipData().getItemCount()];
                    for (int i = 0; i < out.length; i++) out[i] = data.getClipData().getItemAt(i).getUri();
                } else if (data.getData() != null) out = new Uri[] { data.getData() };
            }
            if (chooser != null) chooser.onReceiveValue(out);
            chooser = null;
            return;
        }
        if (res != RESULT_OK || data == null || data.getData() == null) return;
        if (req == SAVE) {
            boolean ok = false;
            try (OutputStream o = getContentResolver().openOutputStream(data.getData())) {
                if (pending != null) { o.write(pending.getBytes("UTF-8")); ok = true; }
            } catch (Exception e) { ok = false; }
            pending = null;
            web.evaluateJavascript("onSaved(" + ok + ")", null);
        } else if (req == OPEN) {
            String text = "";
            try (InputStream in = getContentResolver().openInputStream(data.getData())) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0 && b.size() < MAX) b.write(buf, 0, n);
                text = b.toString("UTF-8");
            } catch (Exception e) { text = ""; }
            web.evaluateJavascript("onFile(" + JSONObject.quote(text).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ")", null);
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF1F5F3);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("file:///android_asset/")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "No app found to open the video", Toast.LENGTH_LONG).show(); }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            private boolean ask(String msg, final JsResult r, boolean cancel) {
                AlertDialog.Builder b = new AlertDialog.Builder(MainActivity.this).setMessage(msg)
                    .setPositiveButton(android.R.string.ok, new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int w) { r.confirm(); } })
                    .setOnCancelListener(new DialogInterface.OnCancelListener() { public void onCancel(DialogInterface d) { r.cancel(); } });
                if (cancel) b.setNegativeButton(android.R.string.cancel, new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int w) { r.cancel(); } });
                b.show();
                return true;
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "image/*", "application/pdf", "application/json" })
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try { startActivityForResult(i, PICK); }
                catch (Exception e) { chooser = null; Toast.makeText(MainActivity.this, "No file app found on this phone", Toast.LENGTH_LONG).show(); return false; }
                return true;
            }
            @Override public boolean onJsAlert(WebView v, String u, String m, JsResult r) { return ask(m, r, false); }
            @Override public boolean onJsConfirm(WebView v, String u, String m, JsResult r) { return ask(m, r, true); }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.onBack?onBack():false", new ValueCallback<String>() {
            public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
}
