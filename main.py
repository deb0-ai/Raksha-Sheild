import os
import sys
import time
import socket
import subprocess
import webbrowser
import functools

# Make print unbuffered
print = functools.partial(print, flush=True)

def is_port_open(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        try:
            s.connect(("127.0.0.1", port))
            return True
        except Exception:
            return False

def free_port(port):
    if sys.platform == "win32":
        try:
            # find connection using netstat
            output = subprocess.check_output(f"netstat -ano | findstr :{port}", shell=True).decode()
            pids = set()
            for line in output.strip().split("\n"):
                parts = line.split()
                if len(parts) >= 5:
                    pid = parts[-1]
                    if pid.isdigit() and int(pid) > 0:
                        pids.add(pid)
            for pid in pids:
                print(f"👉 Freeing port {port} (Killing process {pid})...")
                subprocess.run(f"taskkill /F /PID {pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass

def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")
    logs_dir = os.path.join(backend_dir, "logs")

    # Ensure logs directory exists
    os.makedirs(logs_dir, exist_ok=True)

    backend_log_path = os.path.join(logs_dir, "backend_server.log")
    frontend_log_path = os.path.join(logs_dir, "frontend_server.log")

    print("==================================================")
    print("🛡️  RAKSHA SHIELD - CYBER FRAUD INTELLIGENCE PLATFORM  🛡️")
    print("==================================================")
    print("\nStarting services...")

    # Clear ports if occupied
    free_port(3000)
    free_port(8000)
    time.sleep(0.5)

    # Configure PATH for portable Node if it exists
    node_portable_dir = os.path.join(root_dir, "node-portable", "node-v20.11.0-win-x64")
    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    if os.path.exists(node_portable_dir):
        env["PATH"] = node_portable_dir + os.pathsep + env.get("PATH", "")
        npm_cmd = os.path.join(node_portable_dir, "npm.cmd")
    else:
        npm_cmd = "npm"

    # Configure Python executable for Backend
    venv_python = os.path.join(backend_dir, "venv", "Scripts", "python.exe")
    venv_scripts = os.path.join(backend_dir, "venv", "Scripts")
    python_exe = venv_python if os.path.exists(venv_python) else "python"

    if os.path.exists(venv_scripts):
        env["PATH"] = venv_scripts + os.pathsep + env.get("PATH", "")

    # Start Backend Process
    print("👉 Launching Backend API Server...")
    backend_log = open(backend_log_path, "w", encoding="utf-8")
    backend_proc = subprocess.Popen(
        [python_exe, "main.py"],
        cwd=backend_dir,
        stdout=backend_log,
        stderr=backend_log,
        env=env
    )

    # Start Frontend Process
    print("👉 Launching Frontend Dev Server...")
    frontend_log = open(frontend_log_path, "w", encoding="utf-8")
    
    # Use shell=True on Windows to execute npm run dev correctly
    frontend_proc = subprocess.Popen(
        f'"{npm_cmd}" run dev',
        cwd=frontend_dir,
        stdout=frontend_log,
        stderr=frontend_log,
        shell=True,
        env=env
    )

    # Wait for services to start
    print("\nWaiting for ports to open (8000 for API, 3000 for Frontend)...")
    start_time = time.time()
    backend_ok = False
    frontend_ok = False

    while time.time() - start_time < 15:
        if not backend_ok and is_port_open(8000):
            backend_ok = True
            print("✔️  Backend server is online (Port 8000)")
        if not frontend_ok and is_port_open(3000):
            frontend_ok = True
            print("✔️  Frontend server is online (Port 3000)")
        
        if backend_ok and frontend_ok:
            break
        time.sleep(0.5)

    # Clean screen equivalent or space out
    print("\n" * 2)
    print("==================================================")
    print("🛡️  RAKSHA SHIELD - CYBER FRAUD INTELLIGENCE PLATFORM  🛡️")
    print("==================================================")
    print("\n🚀 Services started successfully!")
    print("\n👉 Frontend Application:   http://localhost:3000")
    print("👉 Backend API Docs:       http://localhost:8000/docs")
    print("👉 API Server URL:         http://localhost:8000")
    print("\n--------------------------------------------------")
    print("💡 Hackathon Quick Login Credentials:")
    print("   👮 Police:  police@raksha.ai  /  123456")
    print("   👤 Citizen: citizen@raksha.ai /  123456")
    print("   🔑 Admin:   admin@raksha.ai   /  123456")
    print("==================================================")
    print("\nLogs are being saved to:")
    print(f" - Backend:  {backend_log_path}")
    print(f" - Frontend: {frontend_log_path}")
    print("\nPress Ctrl+C to stop all services.\n")

    # Automatically open Frontend in default browser
    try:
        webbrowser.open("http://localhost:3000")
    except Exception as e:
        print(f"Could not open browser automatically: {e}")

    try:
        # Keep running until Ctrl+C or one of the processes dies
        while True:
            if backend_proc.poll() is not None:
                print("\n⚠️  Backend process terminated unexpectedly.")
                break
            if frontend_proc.poll() is not None:
                print("\n⚠️  Frontend process terminated unexpectedly.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping services...")
    finally:
        # Terminate processes
        try:
            backend_proc.terminate()
        except Exception:
            pass
        try:
            # Terminate frontend process tree (especially since it used shell=True)
            if sys.platform == "win32":
                subprocess.run(f"taskkill /F /T /PID {frontend_proc.pid}", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                frontend_proc.terminate()
        except Exception:
            pass

        # Close log files
        backend_log.close()
        frontend_log.close()
        print("✔️  All services stopped.")

if __name__ == "__main__":
    main()
