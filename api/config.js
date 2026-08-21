// Development backend URL — updated to use local LAN IP so physical devices
// on the same Wi-Fi can reach the backend. If you prefer ngrok or a hosted
// backend, replace this value with your public URL.
const DEV_LAN_IP = '10.93.151.190';
export const BACKEND_URL = typeof __DEV__ !== 'undefined' && __DEV__
  ? `http://${DEV_LAN_IP}:8001`
  : 'http://127.0.0.1:8001';

// For real-device testing over the internet you can use ngrok, e.g.
// export const BACKEND_URL = 'https://abcd1234.ngrok.io';
