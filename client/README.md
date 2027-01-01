# EventSphere – College Event Management System

EventSphere is a MERN stack web application designed to simplify college event management. It provides a centralized platform where students can explore and register for events, organizers can manage events and participants, and administrators can oversee event activities.

## Features

### Student
- Browse upcoming college events.
- Search and filter events by category.
- View detailed event information.
- Register for events and cancel registrations.
- View registered events.
- Access registration QR codes.

### Organizer
- Create and manage college events.
- Edit and delete created events.
- View event participants.
- Track participant attendance.

### Administrator
- View dashboard statistics.
- View and manage users.
- View all events.
- Approve or reject pending events.

### Security
- User authentication using JWT.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API routes.

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs

## Project Structure

```text
EventSphere/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/pari6637/FSD-III-PROJECT.git
cd EventSphere
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

EventSphere uses MongoDB Atlas to store user accounts, event details, and event registrations.

## Future Enhancements

- Email notifications for event registrations.
- Improved event analytics.
- Calendar integration.
- Online event participation.
- Enhanced mobile responsiveness.

## Deployment

- Frontend: https://eventsphere-fawn.vercel.app/
- Backend: https://eventsphere-backend.onrender.com

The frontend is deployed on Vercel and the backend is hosted on Render.
MongoDB Atlas is used for database management.

## Author

Developed as a Full Stack Development project using the MERN stack.

**GitHub:** https://github.com/pari6637

---

*EventSphere – Campus. Connect. Celebrate.*