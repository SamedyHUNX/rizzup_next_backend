# Rizz Up Backend

This is the backend service for the Rizz Up application, built with [Next.js](https://nextjs.org), [Supabase](https://supabase.com), and [Stream Chat](https://getstream.io/chat/).

## Overview

This project provides API endpoints and backend logic to support the Rizz Up React Native mobile application. It handles authentication, chat functionality, and video calls using Stream.

## Tech Stack

-   **Framework:** [Next.js 16](https://nextjs.org/)
-   **Language:** TypeScript
-   **Database & Auth:** [Supabase](https://supabase.com/)
-   **Real-time Chat & Video:** [Stream](https://getstream.io/)
-   **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)

## Getting Started

### Prerequisites

Ensure you have the following installed:

-   [Node.js](https://nodejs.org/) (v18 or later recommended)
-   npm, yarn, pnpm, or bun

### Installation

1.  Clone the repository:

    ```bash
    git clone <repository-url>
    cd rizz_up_backend
    ```

2.  Install dependencies:

    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```
3. Set up environment variable:

    ```bash
    NEXT_PUBLIC_SUPABASE_API_KEY=
    NEXT_PUBLIC_STREAM_API_KEY=
    STREAM_API_SECRET=
    NEXT_PUBLIC_SUPABASE_URL=
    SUPABASE_SERVICE_ROLE_KEY=
    ```

### Environment Variables

Create a `.env` file in the root directory and add the following environment variables. You will need credentials from your Supabase and Stream dashboards.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
```

### Running the Development Server

Start the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Routes

The backend exposes the following API routes for the mobile app:

-   **`/api/stream/token`**: Generates a user token for Stream Chat/Video authentication.
-   **`/api/stream/channel`**: Handles channel creation or management (check implementation for details).
-   **`/api/stream/video-call`**: Manages video call sessions.

## Learn More

To learn more about the technologies used:

-   [Next.js Documentation](https://nextjs.org/docs)
-   [Supabase Documentation](https://supabase.com/docs)
-   [Stream Chat Documentation](https://getstream.io/chat/docs/)
