# 💍 Wedding Invitation Platform

A modern full-stack wedding invitation platform built with Next.js, TypeScript, Tailwind CSS, and Supabase.

The platform provides a beautiful invitation experience for guests along with a complete admin dashboard for managing invitation content, media, and guest interactions in real time.

## ✨ [Live Demo](https://wedding-invitation-platform-full.vercel.app/)

## 🧪 Try the Admin Demo

Open the [admin dashboard](https://wedding-invitation-platform-full.vercel.app/admin)
and sign in with the demo password: `demo12345`

Edit anything — names, date, venue, theme — and watch the
[invitation page](https://wedding-invitation-platform-full.vercel.app)
update in real time. Demo changes reset daily.

## 📸 Features

### Guest Experience

* Beautiful and responsive wedding invitation page
* Dynamic event details
* Countdown timer to the wedding date
* Background music support
* Interactive location/map integration
* Guestbook for sending wishes and messages
* Mobile-friendly design

### Admin Dashboard

* Secure admin authentication
* Manage invitation details
* Update bride and groom information
* Upload and manage images
* Upload and manage audio files
* Manage guest messages
* Hide, show, and delete messages
* Real-time updates using Supabase Realtime
* Theme customization support

## ⚡ Real-Time Functionality

The application uses Supabase Realtime to instantly synchronize:

* New guest messages
* Message visibility updates
* Admin actions
* Live dashboard notifications

No page refresh required.

## 🛠 Tech Stack

### Frontend

* Next.js 16
* React
* TypeScript
* Tailwind CSS
* Framer Motion

### Backend

* Next.js API Routes
* Supabase

### Database

* PostgreSQL (Supabase)

### Storage

* Supabase Storage

### Deployment

* Vercel

## 📂 Project Structure

```bash
src/
├── app/
│   ├── admin/
│   ├── api/
│   └── page.tsx
│
├── components/
│   ├── admin/
│   ├── invitation/
│   └── shared/
│
├── hooks/
├── lib/
├── types/
└── utils/
```

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/sharabasy/wedding-invitation.git
cd wedding-invitation
```

### Install dependencies

```bash
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Run development server

```bash
npm run dev
```

Open:

```bash
http://localhost:3000
```

## 🔐 Security Notes

* Admin routes are protected using password authentication.
* Sensitive keys are stored using environment variables.
* Storage uploads are handled through secured API endpoints.

## 📈 Future Improvements

* RSVP management system
* Email invitations
* QR code invitations
* Multiple invitation templates
* Multi-language support
* Analytics dashboard

## 👨‍💻 Author

Abdelrahman Sharabasy

GitHub:
https://github.com/sharabasy

LinkedIn:
https://www.linkedin.com/in/abdelrahman-el-sharabasy-91532a279/

---

Built with ❤️ using Next.js, TypeScript, Supabase, and Vercel.
