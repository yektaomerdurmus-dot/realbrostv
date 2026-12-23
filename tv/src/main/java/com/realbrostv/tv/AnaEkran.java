package com.realbrostv.tv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** Televizyon ekrani: realbrostv.com/tv.html sayfasini tam ekran acar, kumandanin Geri tusunu sayfaya baglar. */
public class AnaEkran extends Activity {
  private static final String ADRES = "https://realbrostv.com/tv.html";
  private WebView web;
  private boolean acildi;

  @SuppressLint("SetJavaScriptEnabled")
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(getColorUyumlu());
    WebSettings a = web.getSettings();
    a.setJavaScriptEnabled(true);
    a.setDomStorageEnabled(true);
    a.setUseWideViewPort(true);
    a.setLoadWithOverviewMode(true);
    a.setTextZoom(100);
    a.setAllowFileAccess(false);
    a.setAllowContentAccess(false);
    web.setVerticalScrollBarEnabled(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        // Yalniz kendi sitemiz acilir.
        return !("https".equals(u.getScheme()) && "realbrostv.com".equals(u.getHost()));
      }
      @Override public void onPageFinished(WebView v, String url) {
        acildi = url != null && url.startsWith(ADRES);
        v.requestFocus();
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError h) {
        if (r.isForMainFrame()) hataSayfasi();
      }
    });
    web.addJavascriptInterface(new Kopru(), "RealBrosTV");
    setContentView(web);
    web.loadUrl(ADRES);
  }

  private int getColorUyumlu() { return getResources().getColor(R.color.zemin, getTheme()); }

  private void hataSayfasi() {
    acildi = false;
    web.loadDataWithBaseURL(null, "<meta charset=utf-8><body style='background:#080C1F;color:#fff;font:28px sans-serif;text-align:center;padding-top:30vh'>"
        + "İnternet bağlantısı yok.<br><br>Bağlantını kontrol et, sonra <b>Tamam</b> tuşuna bas.", "text/html", "utf-8", null);
  }

  @Override public boolean dispatchKeyEvent(KeyEvent k) {
    int t = k.getKeyCode();
    if (t == KeyEvent.KEYCODE_BACK) {
      if (k.getAction() == KeyEvent.ACTION_UP && !k.isCanceled()) geri();
      return true;
    }
    if (!acildi && (t == KeyEvent.KEYCODE_DPAD_CENTER || t == KeyEvent.KEYCODE_ENTER)) {
      if (k.getAction() == KeyEvent.ACTION_UP) web.loadUrl(ADRES);
      return true;
    }
    return super.dispatchKeyEvent(k);
  }

  private void geri() {
    if (!acildi) { finish(); return; }
    web.evaluateJavascript("window.rbGeri?rbGeri():'cik'", s -> { if (s == null || !s.contains("ok")) finish(); });
  }

  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

  private class Kopru {
    /** Videoyu televizyonun YouTube uygulamasinda acar. */
    @JavascriptInterface public void video(String id) {
      if (id == null || !id.matches("[\\w-]{11}")) return;
      runOnUiThread(() -> {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.youtube.com/watch?v=" + id));
        try { startActivity(new Intent(i).setPackage("com.google.android.youtube.tv")); }
        catch (ActivityNotFoundException e) {
          try { startActivity(i); }
          catch (ActivityNotFoundException e2) { Toast.makeText(AnaEkran.this, "YouTube uygulaması bulunamadı.", Toast.LENGTH_LONG).show(); }
        }
      });
    }
  }
}
