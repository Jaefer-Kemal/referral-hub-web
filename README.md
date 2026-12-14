# Hospital Referral Hub: web app

The web app for [Hospital Referral Hub](https://github.com/Grand-Climax/Hospital-Referral-System), a university capstone project: hospitals send patient referrals to each other, every step is recorded, and an AI score helps receiving specialists see which cases are most urgent.

Each role gets its own workspace: referring doctor, liaison officer, receiving specialist, receptionist, department head, hospital admin, Ministry analyst and system admin.

The app lives in `referral-hub/` (Next.js 16, React 19, Redux Toolkit, Tailwind CSS 4).

## Run locally

```bash
cd referral-hub
cp .env.example .env.local    # point NEXT_PUBLIC_API_URL at the API
npm install
npm run dev
```

## Public demo

Set `NEXT_PUBLIC_DEMO_MODE=true` and `NEXT_PUBLIC_DEMO_PASSWORD` (the API's `SEED_USER_PASSWORD`). The sign-in page then shows one-click sign-in for each role, and every page shows a read-only notice. Run the API with `DEMO_READ_ONLY=true` so nothing can be changed.

All patients in the demo are fictional. This project is not affiliated with the Ministry of Health.
