package com.alkhtam.app;

import android.security.keystore.*;
import android.util.Base64;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.security.*;
import java.security.spec.ECGenParameterSpec;

@CapacitorPlugin(name = "BiometricSign")
public class BiometricSignPlugin extends Plugin {
  private static final String KEY = "khtam";

  private KeyStore store() throws Exception {
    KeyStore s = KeyStore.getInstance("AndroidKeyStore");
    s.load(null);
    return s;
  }

  @PluginMethod
  public void getPublicKey(PluginCall call) {
    try {
      if (android.os.Build.VERSION.SDK_INT < 23) throw new Exception("التليفون قديم");
      if (!store().containsAlias(KEY)) {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC", "AndroidKeyStore");
        g.initialize(new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_SIGN)
          .setAlgorithmParameterSpec(new ECGenParameterSpec("secp256r1"))
          .setDigests(KeyProperties.DIGEST_SHA256)
          .setUserAuthenticationRequired(true).build());
        g.generateKeyPair();
      }
      byte[] pub = store().getCertificate(KEY).getPublicKey().getEncoded();
      call.resolve(new JSObject().put("key", Base64.encodeToString(pub, Base64.NO_WRAP)));
    } catch (Exception e) { call.reject("سجّل بصمة في التليفون الأول: " + e.getMessage()); }
  }

  @PluginMethod
  public void sign(PluginCall call) {
    getActivity().runOnUiThread(() -> {
      try {
        byte[] data = Base64.decode(call.getString("data"), Base64.DEFAULT);
        Signature s = Signature.getInstance("SHA256withECDSA");
        s.initSign((PrivateKey) store().getKey(KEY, null));
        BiometricPrompt p = new BiometricPrompt(getActivity(), ContextCompat.getMainExecutor(getContext()),
          new BiometricPrompt.AuthenticationCallback() {
            @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
              try {
                Signature ok = r.getCryptoObject().getSignature();
                ok.update(data);
                call.resolve(new JSObject().put("signature", Base64.encodeToString(ok.sign(), Base64.NO_WRAP)));
              } catch (Exception e) { call.reject(e.getMessage()); }
            }
            @Override public void onAuthenticationError(int code, CharSequence msg) { call.reject(msg.toString()); }
          });
        p.authenticate(new BiometricPrompt.PromptInfo.Builder()
          .setTitle("امضي بالبصمة")
          .setNegativeButtonText("إلغاء")
          .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
          .build(), new BiometricPrompt.CryptoObject(s));
      } catch (KeyPermanentlyInvalidatedException e) {
        try { store().deleteEntry(KEY); } catch (Exception x) {}
        call.reject("البصمات اتغيرت، دوس امضي تاني لعمل مفتاح جديد");
      } catch (Exception e) { call.reject(e.getMessage()); }
    });
  }
}
