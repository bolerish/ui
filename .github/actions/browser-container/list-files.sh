# Lists every system file of an image with its mode, owner and hash. It leaves out what the Dockerfile
# removes and what Docker writes into each container.
cd /
kept=(etc usr var -xdev '('
  -path usr/bin/node -o -path usr/bin/npm -o -path usr/bin/npx -o -path usr/bin/corepack
  -o -path usr/include/node -o -path usr/lib/node_modules
  -o -path etc/hosts -o -path etc/hostname -o -path etc/resolv.conf ')' -prune -o)
find "${kept[@]}" -printf '%y %m %U:%G %p -> %l\n' | sort
find "${kept[@]}" -type f -print0 | sort --zero-terminated | xargs --null sha256sum
