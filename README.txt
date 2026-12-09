LOCAL AI — iPhone PWA prototype

WHAT THIS IS
A home-screen web app prototype using WebLLM for local browser inference.
It is not the original Flutter app and does not produce a native .ipa file.

IMPORTANT LIMITS
- Requires HTTPS hosting to install as a home-screen web app.
- First launch needs internet to download JavaScript dependencies and model files.
- Model files are large; this prototype uses a compact 0.5B model.
- After caching, offline inference may work, but iOS may evict site data or limit memory.
- Safari on iOS 26 supports WebGPU, but support does not guarantee this model will fit or run reliably on every iPhone.
- Use normal Safari, not Private Browsing.

HOSTING
Upload the contents of this folder to a static HTTPS host (for example, a GitHub Pages site or Netlify).
Then on iPhone:
1. Open the HTTPS site in Safari.
2. Tap Share.
3. Choose Add to Home Screen.
4. Open Local AI from the new icon.
5. While online, tap Load model and wait for the download/cache to finish.
6. Test with Airplane Mode only after the model reports ready.

PRIVACY
Chat messages are sent to the model running in the browser and saved in localStorage on this device.
The model runtime and model weights are downloaded from external hosting on first use.
No chat backend or account is configured in this prototype.
