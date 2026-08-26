# nabecare

This repository contains the code for a mobile, backend and web applications for nabecare.

## Optional OTP Login

OTP login is currently hidden from the public login screen so the app can be used without paid SMS. If it is enabled later, it sends codes through Twilio. Configure the backend before starting it:

```powershell
$env:TWILIO_ACCOUNT_SID = "your-account-sid"
$env:TWILIO_AUTH_TOKEN = "your-auth-token"
$env:TWILIO_PHONE_NUMBER = "+1your-twilio-number"
python server.py
```

The mobile number must belong to a registered NabeCare user. OTPs expire after five minutes and are limited to five verification attempts.

## Deploy On Render

1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository. Render will use `render.yaml` to create the API and static site.
3. Add the three Twilio environment values to the `nabecare-api` service.
4. Copy the deployed API URL and replace `REPLACE_WITH_RENDER_BACKEND_URL` in `index.html`.
5. Commit and push that change so Render redeploys the static site.

The API must be deployed before the frontend URL is updated. Do not commit Twilio credentials.
