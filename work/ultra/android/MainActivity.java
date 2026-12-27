package studio.dune.longshaultra;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.*;
public class MainActivity extends Activity {
  private WebView w;
  private static final String HOME="https://appassets.androidplatform.net/";
  public void onCreate(Bundle b){
    super.onCreate(b);
    w=new WebView(this);
    w.setBackgroundColor(0xff191411);
    setContentView(w);
    WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setTextZoom(100);
    s.setMediaPlaybackRequiresUserGesture(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setBlockNetworkLoads(true);
    w.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){
        String url=r.getUrl().toString();
        if(url.startsWith(HOME)){
          String name=url.substring(HOME.length());
          if(name.matches("[a-zA-Z0-9_-]+[.](html|css|js|webp|png)")){
            String ext=name.substring(name.indexOf('.')+1);
            String mime=ext.equals("js")?"text/javascript":ext.equals("html")||ext.equals("css")?"text/"+ext:"image/"+ext;
            try{return new WebResourceResponse(mime,mime.startsWith("text")?"utf-8":null,getAssets().open(name));}catch(IOException ignored){}
          }
        }
        return new WebResourceResponse("text/plain","utf-8",null);
      }
    });
    w.loadUrl(HOME+"index.html");
  }
  public void onWindowFocusChanged(boolean on){
    super.onWindowFocusChanged(on);
    if(on)getWindow().getDecorView().setSystemUiVisibility(5894);
  }
  public void onBackPressed(){
    w.evaluateJavascript("window.goBack && goBack()",null);
  }
  protected void onDestroy(){
    w.stopLoading();
    w.destroy();
    super.onDestroy();
  }
  protected void onPause(){w.evaluateJavascript("window.setPausedMusic && setPausedMusic(true);window.persist && persist()",null);w.onPause();super.onPause();}
  protected void onResume(){super.onResume();w.onResume();w.evaluateJavascript("window.setPausedMusic && setPausedMusic(false)",null);}
}
