# Enterprise RAG Platform

Enterprise RAG Platform is an AI-based knowledge management system built
using the MERN stack and Google Gemini.

In this project, organizations can upload their documents, create
knowledge bases, and ask questions using AI. The AI finds relevant
information from the uploaded documents and generates answers.

## Features

### Authentication
- User registration and login
- Logout
- Forgot and reset password
- JWT access and refresh tokens
- Password hashing using bcrypt
- Role-based access control

### Organization Management
- Create and manage organizations
- Manage users and assign roles
- Create and manage departments
- Assign employees to departments
- Manage organization settings

### Knowledge Base Management
- Create and manage knowledge bases
- Organize documents
- Organization-based access

### Document Management
- Upload single or multiple documents
- Support PDF, DOCX, TXT, CSV and Markdown files
- File size and type validation
- Document preview
- Document versioning
- Delete and reprocess documents
- Track document processing status

### AI Chat and RAG
- Extract text from documents
- Split text into smaller chunks
- Generate embeddings using Gemini
- Store embeddings in MongoDB
- Find relevant information using vector search
- Generate AI answers
- Display document sources
- Maintain chat history

### Analytics and Admin
- Total organizations, users and documents
- Processed and failed documents
- Total AI queries
- Average response time
- Token consumption
- Estimated AI cost
- Daily and monthly usage
- Audit logs
- AI model and usage limit management

## User Roles

- Super Admin - Manages all organizations and users.
- Organization Admin - Manages their own organization.
- Knowledge Manager - Uploads and manages documents.
- Employee - Asks questions and uses AI chat.

## Technologies Used

### Frontend
- React.js
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Multer
- Nodemailer

### Artificial Intelligence
- Google Gemini API
- Google Gemini Embeddings
- MongoDB Atlas Vector Search
- Retrieval-Augmented Generation (RAG)

## Project Structure

```text
Enterprise RAG Platform/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── rag/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── index.js
│   │   └── seedSuperAdmin.js
│   └── package.json
│
├── Rag frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## How RAG Works

1. User uploads a document.
2. The system extracts text from the document.
3. Text is divided into small chunks.
4. Gemini generates embeddings for each chunk.
5. Embeddings are stored in MongoDB.
6. User asks a question.
7. The system finds relevant document chunks.
8. Gemini generates an answer using the retrieved information.
9. The answer is displayed with document sources.

## Installation and Setup

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/src/` and add your credentials.

```env
PORT=8000
MONGO_URL=your_mongodb_url
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
GEMINI_API_KEY=your_gemini_api_key

SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_EMAIL=superadmin@gmail.com
SUPER_ADMIN_PASSWORD=your_password

SMTP_EMAIL=your_email
SMTP_PASSWORD=your_google_app_password
FRONTEND_URL=http://localhost:5173
```

Do not upload the `.env` file to GitHub.

### Create Super Admin

```bash
node src/seedSuperAdmin.js
```

### Start Backend

```bash
node src/index.js
```

Backend runs on `http://localhost:8000`

### Frontend Setup

Open another terminal.

```bash
cd "Rag frontend"
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### MongoDB Atlas Setup

Create the following indexes in the `documentchunks` collection:

- `vector_index` for vector search
- `keyword_index` for keyword search

These indexes are required for the document retrieval process.

## Project Status

The basic application code has been developed.
Live integration testing and advanced features are still pending.

## Future Improvements

- Redis
- BullMQ
- Background document processing
- Docker and Docker Compose
- AWS deployment
- GitHub Actions
- Application monitoring

## Conclusion

This project helps organizations manage their documents and access
information easily using AI. It also helps in understanding the MERN
stack, RAG, embeddings, vector search and role-based access control.