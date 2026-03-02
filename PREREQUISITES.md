# Kanso V5 Prerequisites

To run the Kanso V5 application successfully, you will need to install the following software on your system.

## 1. Node.js
Kanso's frontend and desktop application shell are built using Electron and Node.js.

- **Required Version:** Node.js 18 or higher.
- **Download Link:** [nodejs.org](https://nodejs.org/en/download/)
- **Verification:** Open your terminal/command prompt and run:
  ```bash
  node --version
  npm --version
  ```

## 2. Python
Kanso's backend engine is built with Python and FastAPI, utilizing specialized libraries like `sentence-transformers` and `faiss-cpu`.

- **Required Version:** Python 3.10 or higher.
- **Download Link:** [python.org](https://www.python.org/downloads/)
- **Important:** During installation on Windows, ensure you check the box that says **"Add Python to PATH"**.
- **Verification:** Open your terminal/command prompt and run:
  ```bash
  python --version
  ```

---

## Running the Application

Once both prerequisites are installed on your Windows system, you can start the application using the provided batch script.

1. Navigate to the project directory (`d:\kanso_v5`).
2. Double-click the `run-kanso.bat` file, or run it from your command prompt:
   ```cmd
   .\run-kanso.bat
   ```

The script will automatically install both the Python required packages (`backend/requirements.txt`) and Node.js packages (`package.json`), and then launch the Kanso desktop application.
