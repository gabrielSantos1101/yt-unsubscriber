# YouTube Unsubscriber - Bulk Subscription Cleanup

This project is a Node.js automation tool built with Playwright to mass unsubscribe from YouTube channels while allowing you to keep specific channels of interest through an exception list.

---

## 🚀 How It Works

The script connects to a real instance of Google Chrome running in **Remote Debugging Mode**. This allows the automation to use your already logged-in session without being blocked by Google's anti-bot security, as it "takes control" of your actual browser.

## 🛠️ Requirements

- **Node.js** installed.
- **Google Chrome** installed on Windows.
- **Playwright** (installed via `npm install playwright`).

---

## 📖 Step-by-Step Instructions

### 1. Prepare the Browser (Debug Mode)

For the script to connect to Chrome, you must open the browser with a special configuration.

1. **Close all open Chrome windows** completely.
2. Open **PowerShell** or your preferred terminal.
3. Run the following command:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\chrome-debug"
```

*   **Note:** This will open a "fresh" Chrome window. If you are not logged into YouTube in this window, **log in manually** before proceeding.
*   **Tip:** Keep this window open throughout the entire process.

### 2. Verify the Connection

Before running the code, you can verify if Chrome is ready by opening this link in your standard browser:
`http://127.0.0.1:9222/json/version`

If you see JSON text (containing Chrome versions), the connection is active!

### 3. Run the Script

With the debug Chrome window open and logged into YouTube:

1. Navigate to the project folder in your terminal.
2. Run the command:

```bash
node index.js
```

---

## ⚙️ Configuration (Filtered Channels)

The script has a list of keywords for channels you **DO NOT** want to unsubscribe from (Exceptions). You can edit this list directly in the `index.js` file, in the `skipKeywords` variable:

```javascript
const skipKeywords = ['MrBeast'];
```

Any channel containing one of these names will be ignored by the script and will remain in your subscription list.

---

## ⚡ Troubleshooting

### Error: ECONNREFUSED 127.0.0.1:9222
This means the script could not find Chrome on port 9222.
- **Cause:** Chrome wasn't opened with the correct command, or old Chrome processes are still running.
- **Solution:** Run `taskkill /F /IM chrome.exe /T` in the terminal and then repeat the Chrome startup command in Step 1.

### Error: Element is not attached to the DOM
This happens when the YouTube page updates too quickly and the script tries to click a button that disappeared.
- **Solution:** The script already has built-in delays, but you can increase the wait time in `await page.waitForTimeout(2000);` if needed.

---

## 📝 License
This project is for personal use only. Use responsibly to avoid spam detection by YouTube.