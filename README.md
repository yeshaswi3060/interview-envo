# Interview Envo

A secure interview management platform with advanced candidate monitoring and anti-cheat protection.

## Features

- 🔐 **Secure Authentication** - Firebase-powered login system
- 📄 **Resume Analysis** - AI-powered resume parsing and question generation
- 🔗 **Shareable Links** - Generate unique interview links for candidates
- 📡 **Real-time Tracking** - Monitor candidate status (link clicked, app downloaded, etc.)
- 🛡️ **Anti-Cheat Monitoring** - Desktop app integration for interview integrity

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **Backend**: Firebase (Firestore, Authentication)
- **AI**: Groq API for resume analysis

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yeshaswi3060/interview-envo.git
cd interview-envo
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file with your credentials:
```env
# Groq API Key
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firestore Database
3. Add the security rules from `firestore.rules`
4. Enable Authentication (Email/Password)

## Project Structure

```
src/
├── app/              # Next.js app router pages
│   ├── dashboard/    # Interviewer dashboard
│   ├── interview/    # Interview session page
│   ├── candidate/    # Candidate landing page
│   └── login/        # Authentication
├── components/       # Reusable React components
├── lib/              # Utilities (Firebase, PDF, Groq)
├── hooks/            # Custom React hooks
└── constants/        # App constants
```

## License

MIT
