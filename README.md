# LMAITFY — Let me AI that for you

The classic LMGTFY meme, upgraded for the AI era. Pick an assistant (Claude, ChatGPT or Gemini), type the question you keep getting asked, and send back a link that politely teaches them how to do it themselves.

Static site: no build, no backend, no API keys. Works on GitHub Pages as-is.

**Live: https://YOUR_USER.github.io/lmaitfy/** (update after first deploy)

## Run locally

```sh
python3 -m http.server 4173 --bind 0.0.0.0
```

Open http://localhost:4173. Generated links use the current origin: to share outside your machine, publish first.

## GitHub Pages

Deploy the root files from your chosen branch in Settings → Pages. All assets use relative paths and links carry their state in the URL fragment, so it works from a project subdirectory too.

## How it works

Link format: `#v=1&ai=claude&q=Question`. Up to 500 UTF-16 units. The link is self-contained; localStorage only stores theme and provider preferences. Storage is optional and its failures never break the app. Text is inserted with textContent, never as HTML. No analytics.

The ending offers copying the question and opening the provider. No unverified prefill URL formats are assumed. No APIs are called and no real responses are simulated. The scenes are illustrative recreations, not official interfaces. With reduced motion, the final screen is shown directly.

Fonts (DM Sans, Space Grotesk) load from Google Fonts, with system fonts as fallback.

## Buy me a coffee

If this made you smile, consider [buying me a coffee](https://buymeacoffee.com/ivaldes) ☕
