Mobile app (Expo) setup

1) Prerequisites
- Node.js (16+), npm
- Expo CLI: `npm install -g expo-cli` (or use `npx expo`)
- For testing on a device: install `ngrok` to expose local backend

2) Install and run

```bash
cd "c:\Users\raish\OneDrive\Desktop\Minor projects\nabecare"
npm install
# Start your Python backend locally
venv\.\Scripts\Activate.ps1
python server.py

# (optional) expose backend to the internet for a real device
# ngrok http 8001

# Start Expo
npx expo start
```

3) Notes
- If you test on Android emulator, default backend is `http://10.0.2.2:8001`.
- For a physical device replace `BACKEND_URL` in `api/config.js` with your ngrok URL.
