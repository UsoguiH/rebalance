#!/usr/bin/env python3
"""Run a program in a real terminal (a pseudo-terminal) for Crew, with no extra packages.

    python3 pty-helper.py COLS ROWS -- claude --resume <session>

Bytes on stdin go to the program as typed keys; whatever it draws comes out on stdout.
File descriptor 3 carries resize requests, one per line: "COLS ROWS".
"""
import fcntl, os, pty, select, signal, struct, sys, termios

def main():
    cols, rows = int(sys.argv[1]), int(sys.argv[2])
    argv = sys.argv[sys.argv.index('--') + 1:]
    pid, fd = pty.fork()
    if pid == 0:
        os.environ.setdefault('TERM', 'xterm-256color')
        os.environ['COLORTERM'] = 'truecolor'
        os.execvp(argv[0], argv)
    def size(c, r):
        fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', r, c, 0, 0))
        try: os.kill(pid, signal.SIGWINCH)
        except OSError: pass
    size(cols, rows)
    ctl = 3 if _isopen(3) else None
    ins = [fd, 0] + ([ctl] if ctl is not None else [])
    buf = b''
    while True:
        try: r, _, _ = select.select(ins, [], [])
        except InterruptedError: continue
        if fd in r:
            try: data = os.read(fd, 65536)
            except OSError: data = b''
            if not data: break
            os.write(1, data)
        if 0 in r:
            data = os.read(0, 65536)
            if not data: ins.remove(0)
            else: os.write(fd, data)
        if ctl is not None and ctl in r:
            data = os.read(ctl, 1024)
            if not data: ins.remove(ctl); ctl = None
            else:
                buf += data
                while b'\n' in buf:
                    line, buf = buf.split(b'\n', 1)
                    try: c, rr = map(int, line.split()); size(c, rr)
                    except ValueError: pass
    _, status = os.waitpid(pid, 0)
    sys.exit(os.waitstatus_to_exitcode(status) if hasattr(os, 'waitstatus_to_exitcode') else 0)

def _isopen(n):
    try: os.fstat(n); return True
    except OSError: return False

if __name__ == '__main__':
    main()
