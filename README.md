# 💄 Beauty Studio

A modern and elegant web application for booking beauty services, designed to simplify communication between clients and salon owners. The system enables quick appointment scheduling without requiring user registration, while providing full administrative control over content and reservations.

---

## ✨ Key Features

* Appointment booking without user accounts
* Full control for the salon owner
* Dynamic content management
* Automated email notifications
* Clean, modern, and responsive design

---

## 👤 Client Experience

Users can easily book appointments through an intuitive interface:

* browse available services
* select date and time
* enter personal information:

  * full name
  * phone number
  * email address

After booking:

* the appointment is created with **"pending"** status
* a confirmation page is displayed

---

## 🔐 Admin Access

The admin panel is protected and accessible **only to the salon owner**:

* authentication is handled via Clerk
* only a predefined email is allowed
* all other users are blocked and redirected

---

## 🛠️ Admin Capabilities

### 📅 Appointment Management

* view all bookings
* accept appointments
* reject appointments

---

### 💇‍♀️ Service Management

* create new services
* update existing services
* delete services
* upload and manage service images

---

### 🖼️ Gallery Management

* organize images by categories (e.g. hair, nails, makeup)
* add new images
* edit and delete images

---

### 🎨 Content Management

* update homepage banner
* edit salon information:

  * working hours
  * phone number
  * salon address
* full control over application content

---

## 🔄 Booking Flow

1. User selects service, date, and time
2. User enters personal information
3. Appointment is created with **"pending"** status
4. Admin reviews the request and:

   * ✅ accepts the appointment
   * ❌ rejects the appointment
5. User receives an email notification with the updated status

---

## 📧 Email Notifications

The system automatically sends emails when:

* an appointment is accepted
* an appointment is rejected

---

## 🧰 Tech Stack

| Technology      | Description          |
| --------------- | -------------------- |
| Next.js         | Full-stack framework |
| React           | UI library           |
| TypeScript      | Static typing        |
| Tailwind CSS    | Styling              |
| MongoDB         | Database             |
| Mongoose        | ODM                  |
| Clerk           | Admin authentication |
| UploadThing     | File uploads         |
| React Hook Form | Form handling        |
| Zod             | Validation           |
| Nodemailer      | Email service        |
| Framer Motion   | Animations           |

---

## 📦 Installation & Setup

```bash
git clone https://github.com/your-username/beauty-studio.git
cd beauty-studio
npm install
npm run dev
```

The app will be available at:

```
http://localhost:3000
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

UPLOADTHING_SECRET=
UPLOADTHING_APP_ID=

EMAIL_USER=
EMAIL_PASS=

ADMIN_EMAIL=your-email@example.com
```

---

## 📁 Project Structure

```
/app        → pages and routing
/components → UI components
/lib        → utilities and configs
/models     → database models
/api        → backend logic
/public     → static files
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

## 🎯 Project Goal

The goal of this application is to digitize beauty salon operations by:

* simplifying appointment booking
* reducing manual communication
* enabling efficient content and service management

---

## 🚀 Future Improvements

Potential enhancements include:

* online payments
* SMS notifications
* user accounts
* mobile application

---

## 👩‍💻 Author

Nevena Mitić

---

