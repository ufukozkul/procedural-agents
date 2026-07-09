
# Army Project

Welcome to the **Army** project! This repository contains a full-stack application consisting of a ReAct-based AI agent backend and a modern React frontend.
## Flow 1
<img width="1325" height="705" alt="army_1" src="https://github.com/user-attachments/assets/53350dc6-53f5-4769-9f76-878af5198daf" />

## Flow 2
<img width="1381" height="737" alt="army_2" src="https://github.com/user-attachments/assets/abe16cd9-9ed8-4302-8946-b32de7d45c20" />

## Flow 3 (The Complex One)
<img width="1390" height="741" alt="army_3" src="https://github.com/user-attachments/assets/68641831-c0cc-453b-bca3-7830f9aaac45" />

## Flow 4 (The Complex One)
<img width="1356" height="714" alt="army_4" src="https://github.com/user-attachments/assets/8ce93d0b-d586-4d13-81c0-882217ea5afc" />


## Project Structure

The project is divided into two main directories:

- **`backend/`**: A Python-based ReAct agent built with `agents-cli` and `uv` package manager.
- **`frontend/`**: A React application built with Vite, TypeScript, and SWC/Oxc.

```
army/
├── backend/       # AI Agent logic and API (Python)
└── frontend/      # Web User Interface (React + Vite)
```

## Prerequisites

Make sure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (for the frontend)
- [uv](https://docs.astral.sh/uv/getting-started/installation/) (Python package manager for the backend)
- **agents-cli** (`uv tool install google-agents-cli`)

---

## 🚀 How to Run the Project

You will need to run the backend and the frontend in separate terminal windows.

### 1. Running the Backend

The backend provides the API and the core agent logic.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   agents-cli install
   ```
3. Run the local development server (playground):
   ```bash
   agents-cli playground
   ```
   *Note: Ensure your `.env` file is properly configured in the `backend/` directory with necessary credentials (e.g., Google API keys).*

### 2. Running the Frontend

The frontend provides the user interface to interact with the backend.

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

Open the URL provided by Vite (usually `http://localhost:5173`) in your browser to interact with the application.

---

## Development & Deployment

### Backend
- Edit your agent logic in `backend/app/agent.py`. The playground auto-reloads on save.
- Deploy via Google Cloud using `agents-cli deploy`.

### Frontend
- Edit your components inside `frontend/src/`. Vite provides Hot Module Replacement (HMR) for instant updates.

For more detailed information on each part of the system, please refer to the specific README files located in the `backend/` and `frontend/` directories.
