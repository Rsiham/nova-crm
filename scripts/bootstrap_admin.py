import os
import getpass
import subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parent.parent)

email = input("Admin email: ").strip()
password = getpass.getpass("Admin password: ")
confirm = getpass.getpass("Confirm password: ")

if not email or password != confirm:
    raise SystemExit("Invalid email or passwords do not match")

if len(password) < 12 or len(password.encode("utf-8")) > 72:
    raise SystemExit("Password must contain at least 12 characters and at most 72 UTF-8 bytes")

env = os.environ.copy()
env["APP_BOOTSTRAP_ADMIN_EMAIL"] = email
env["APP_BOOTSTRAP_ADMIN_PASSWORD"] = password

try:
    subprocess.run([
        "docker", "compose", "run", "--rm", "--no-deps",
        "-e", "SPRING_PROFILES_ACTIVE=prod,bootstrap",
        "-e", "APP_BOOTSTRAP_ADMIN_EMAIL",
        "-e", "APP_BOOTSTRAP_ADMIN_PASSWORD",
        "backend"
    ], env=env, check=True)
except KeyboardInterrupt:
    pass
