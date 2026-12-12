"""Forward local terminal connection parameters to the Firefox background page."""
import json
import os
from pathlib import Path
import re
import select
import socket
import stat


def serve_terminal_listener(source, sink, profile, write_frame):
    import fcntl

    if not isinstance(profile, str) or not re.fullmatch(r"[a-f0-9-]{36}", profile):
        raise ValueError("Invalid Firefox extension origin")
    runtime = Path(os.environ.get("XDG_RUNTIME_DIR") or f"/run/user/{os.getuid()}")
    directory = runtime / "qoj-vp"
    directory.mkdir(mode=0o700, exist_ok=True)
    details = directory.lstat()
    if not stat.S_ISDIR(details.st_mode) or details.st_uid != os.getuid() or details.st_mode & 0o077:
        raise ValueError("QOJ VP requires a private runtime directory")
    path = directory / f"{profile}.sock"
    with (directory / f"{profile}.lock").open("ab") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as listener:
            path.unlink(missing_ok=True)
            listener.bind(str(path))
            try:
                listener.listen()
                while True:
                    ready, _, _ = select.select([source, listener], [], [])
                    if source in ready:
                        # This connection carries only the initial handshake from Firefox.
                        return 0
                    connection, _ = listener.accept()
                    with connection, connection.makefile("rb") as request:
                        connection.settimeout(1)
                        try:
                            message = json.loads(request.readline(256))
                            port, token = message["port"], message["token"]
                            if (type(port) is not int or not 1 <= port <= 65535
                                    or not isinstance(token, str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}", token)):
                                continue
                            write_frame(sink, {"type": "terminal-connect", "port": port, "token": token})
                            connection.sendall(b"ok\n")
                        except (ValueError, KeyError, TypeError, OSError):
                            continue
            finally:
                path.unlink(missing_ok=True)
