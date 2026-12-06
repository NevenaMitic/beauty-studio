# 💄 Beauty Studio

A modern and elegant web application for booking beauty services, designed to simplify communication between clients and salon owners. Clients can book an appointment in under a minute **without creating an account**, while the owner keeps full control over reservations and website content from a protected admin panel.

🔗 **Live demo:** [leyluna-beauty.vercel.app](https://leyluna-beauty.vercel.app)

---

## ✨ Key Features

* Appointment booking without user accounts
* Private link for every booking, to view or cancel it and to request a change
* Owner approval workflow (pending, approved, rejected, cancelled)
* Automated email notifications
* Dynamic content management (services, categories, gallery, salon info)
* Admin dashboard with statistics, calendar and to-do list
* Light and dark theme, clean and responsive design

---

## 👤 Client Experience

Users can easily book appointments through an intuitive interface:

* browse categories, services and gallery
* select one or more services
* pick a date and time from a live availability calendar
  * working hours are respected
  * already booked slots are unavailable
* enter personal information:
  * full name
  * phone number
  * email address

After booking:

* the appointment is created with **"pending"** status
* a confirmation page is displayed
* an email arrives with a **private management link**

### 🔗 Managing an appointment

Through the private link in the email, the client can:

* check the current status
* **cancel** the appointment
* send a **change request** to the salon, which replies by email or phone (the appointment stays unchanged until the owner changes it)

---

## 🔐 Admin Access

The admin panel is protected and accessible **only to the salon owner**:

* authentication is handled via Clerk
* access is limited to a predefined list of admin user IDs
* all other users are blocked and redirected
* the same check is enforced on the server for every admin API route, not only in the interface

---

## 🛠️ Admin Capabilities

### 📊 Dashboard

* appointment statistics by status
* revenue overview and most popular services
* latest bookings
* daily to-do list with a calendar

---

### 📅 Appointment Management

* calendar and list of all bookings, filterable by status
* accept, reject or cancel appointments
* move an appointment to a new time using the availability calendar
* clients are notified by email automatically

---

### 💇‍♀️ Service and Category Management

* create, update and delete services
* set price, discount and duration
* organize services by categories
* upload and manage images

---

### 🖼️ Gallery Management

* organize images by categories (e.g. hair, nails, makeup)
* add, edit and delete images

---

### 🎨 Content Management

* update homepage banner
* edit salon information:
  * working hours per day
  * phone number
  * email and salon address
  * description shown on the "About us" page

---

## 🔄 Booking Flow

1. User selects service, date, and time
2. User enters personal information
3. The server validates the request (working hours, availability, price) and creates the appointment with **"pending"** status
4. User receives an email with a private link to manage the appointment
5. Admin reviews the request and:
   * ✅ accepts the appointment
   * ❌ rejects the appointment
6. User receives an email notification with the updated status
7. If the client cancels or asks for a change via the private link, the owner is notified by email

---

## 📧 Email Notifications

The system automatically sends emails when:

* a booking request is received (with the private link)
* an appointment is accepted, rejected or cancelled
* the owner moves an appointment to a new time (optional, can be turned off per change)
* a client cancels an appointment or asks to change it (sent to the owner, with the client set as reply-to)

---

## 🛡️ Security

* **Private booking links:** every appointment gets a long random token. Only its hash is stored in the database, so links cannot be guessed or recovered from the database.
* **Server-side validation:** prices, duration, working hours, booking horizon and overlapping appointments are all checked on the server, never trusted from the browser.
* **Protected admin API:** every route that changes data or returns personal data requires an authenticated admin.
* **Privacy by design:** the public availability endpoint returns only time slots, never client data.
* **Rate limiting:** public endpoints are limited per IP address (Upstash Redis).
* **Email safety:** user input is escaped before being placed into emails.

---

## 🧰 Tech Stack

| Technology       | Description                         |
| ---------------- | ----------------------------------- |
| Next.js          | Full-stack framework (App Router)   |
| React            | UI library                          |
| TypeScript       | Static typing                       |
| Tailwind CSS     | Styling                             |
| shadcn/ui        | UI components                       |
| MongoDB          | Database                            |
| Mongoose         | ODM                                 |
| Clerk            | Admin authentication                |
| UploadThing      | File uploads                        |
| React Hook Form  | Form handling                       |
| Zod              | Validation                          |
| Nodemailer       | Email service                       |
| Upstash Redis    | Rate limiting                       |
| date-fns         | Date handling (time zone aware)     |
| Framer Motion    | Animations                          |

---

## 📦 Installation & Setup

**Requirements:** Node.js 20.9 or newer, a MongoDB database, and accounts for Clerk, UploadThing and Upstash.

```bash
git clone https://github.com/NevenaMitic/beauty-studio.git
cd beauty-studio
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The app will be available at:

```
http://localhost:3000
```

### First run

1. Sign in at `/login` with your Clerk account and add its user ID to `ADMIN_USER_IDS`
2. Open the admin panel, then **Informacije o salonu**, and set the working hours and contact details (booking is not possible without working hours)
3. Add categories and services

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local` in the root directory and fill in the values:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | MongoDB connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `ADMIN_USER_IDS` | Comma-separated Clerk user IDs allowed to access the admin panel |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site, used in email links (no trailing slash) |
| `OWNER_EMAIL` | Email that receives notifications about client changes and cancellations |
| `EMAIL_USER` | Gmail address used to send emails |
| `EMAIL_PASS` | Gmail app password |
| `UPLOADTHING_TOKEN` | UploadThing token |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |

> Rate limiting is skipped when the Upstash variables are missing. That is convenient locally, but they must be set in production.

---

## 📁 Project Structure

```
/app
  /(client)     → public pages (home, services, gallery, booking, contact...)
  /(user)       → login and unauthorized pages
  /admin        → protected admin panel
  /api          → backend route handlers
/components     → UI components
/lib            → utilities, auth, booking rules, email, rate limiting
/models         → database models
/public         → static files
proxy.ts        → route protection (Clerk middleware)
```

---

## 📜 Available Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # start production server
npm run lint    # lint code
```

---

## 🚀 Deployment

The app is deployed on [Vercel](https://vercel.com/). Add all environment variables in the project settings, make sure the MongoDB network access allows the connection, and redeploy after changing variables.

> Clerk production instances require a custom domain, so a `*.vercel.app` deployment uses a Clerk development instance.

---

## 🎯 Project Goal

The goal of this application is to digitize beauty salon operations by:

* simplifying appointment booking
* reducing manual communication
* enabling efficient content and service management

---

## 🔮 Future Improvements

Potential enhancements include:

* online payments
* SMS notifications
* optional user accounts
* multiple languages
* mobile application

---

## 👩‍💻 Author

**Nevena Mitić**

[GitHub](https://github.com/NevenaMitic)