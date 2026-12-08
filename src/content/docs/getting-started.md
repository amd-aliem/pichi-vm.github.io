---
title: "Getting started: your first pichi VM"
description: "Install pichi, boot a ready-made image, and build your own Fedora VM that boots straight to a root shell."
order: 1
---

# Getting started: your first pichi VM

This guide goes from nothing to a Fedora VM with a root shell. You will:

1. Install pichi.
2. Boot a ready-made image to confirm the install works.
3. Build your own image that boots into a shell.

> **What is pichi?** Pichi manages VM images as OCI artifacts (like container
> images) and boots them. It is the `docker`/`podman`-style front-end; the
> `dillo` monitor does the actual running. Installing pichi also installs
> `dillo` and the `madrillo` monitor.

---

## 0. Prerequisites

This project supports macOS and Windows but this guide is currently Linux-only.

Linux host with KVM

```sh
ls /dev/kvm && grep -m1 -oE 'vmx|svm' /proc/cpuinfo
```

---

## 1. Install pichi

**Fedora:**

```sh
sudo dnf copr enable npmccallum/pichi
sudo dnf install pichi
```

**Ubuntu** (the PPA is `pichi`, not `pichi-vm`):

```sh
sudo add-apt-repository ppa:nmccallum/pichi
sudo apt update
sudo apt install pichi
```

Verify installation:

```sh
pichi --version
```

> **No package for your Ubuntu release?** The PPA targets the current LTS and
> newer. If `apt` finds nothing, point it at the nearest LTS build, which is
> usually compatible:
>
> ```sh
> sudo add-apt-repository "deb https://ppa.launchpadcontent.net/nmccallum/pichi/ubuntu noble main"
> sudo apt update && sudo apt install pichi
> ```

---

## 2. One-time host setup

### KVM access

```sh
sudo usermod -aG kvm "$USER"
```

Log out and back in for the group to apply.

### Hugepages

Guest RAM comes from the kernel's 2 MiB hugepage pool, not ordinary RAM, so you
reserve it up front. A 2 GiB guest needs 1024 pages; reserve 8 GiB worth:

```sh
sudo sysctl -w vm.nr_hugepages=4096
echo 'vm.nr_hugepages = 4096' | sudo tee /etc/sysctl.d/90-hugepages.conf  # persist
```

Confirm the pool (you can get fewer pages than asked if RAM is fragmented):

```sh
grep HugePages_Total /proc/meminfo
```

---

## 3. Boot a ready-made image

Confirm the install works by booting an image that already exists:

```sh
pichi pull ghcr.io/pichi-vm/pichi-build:latest
pichi run ghcr.io/pichi-vm/pichi-build:latest --memory 2g --cpus 2
```

A few kernel boot lines appear, then it goes quiet. That image is a headless
build appliance with no login prompt: it boots and waits for work, so silence
means it's working. Press `Ctrl-C` to stop watching, then clean up:

```sh
for id in $(pichi ps -aq); do pichi stop --time 0 "$id"; done
```

Kernel output means your install is good. Next, build something you can log
into.

---

## 4. Build your own image

This example is two files: a build plan (`pichi.yaml`) and one config file
(`autologin.conf`). Create a working directory and add both files to it:

```sh
mkdir ~/hello-shell
cd ~/hello-shell
```

### `pichi.yaml`

The plan reads top to bottom as: start from Fedora, make the console log in as
root, boot to a normal shell.

```yaml
# Your first pichi image: Fedora that boots straight to a root shell.
version: 1

stages:
  # One stage: start from the Fedora base and add a console autologin.
  interactive:
    extend: ghcr.io/pichi-vm/fedora:43
    steps:
      # agetty + /bin/login (needed for the shell prompt).
      - exec:
          command: dnf -y --setopt=install_weak_deps=False install util-linux
          network: true
      # Drop-in that makes the console getty log in as root automatically.
      - copy:
          path: autologin.conf
          into: /etc/systemd/system/serial-getty@hvc0.service.d/autologin.conf

image:
  # Use the stage above as the root filesystem.
  root: interactive
  # Reuse the Fedora base's kernel (no kernel build needed), and tweak the
  # boot settings so an interactive login shell appears on the console.
  boot:
    inherit: ghcr.io/pichi-vm/fedora:43
    extend:
      kernel.console: hvc0 # the pichi console device
      kernel.systemd.unit: multi-user.target # boot to a normal multi-user system
      kernel.systemd.getty_auto: null # allow the console login prompt
      kernel.systemd.tty.term.console: null # use a normal terminal type

requirements:
  slot: pci
  cpus: { recommended: 2 }
  memory: { required: 2048, recommended: 4096 }
  storage: { required: 1024, recommended: 2048 }
```

`stages` is the work: extend a base image, run steps on it. `image` is the
result: which stage is the root filesystem and how it boots. `extend` adds to an
image; `inherit` reuses its kernel so you don't build one. The full key
reference lives in the [conglobate docs](https://github.com/pichi-vm/conglobate).

### `autologin.conf`

The systemd drop-in that the `copy` step installs. It replaces the console
getty's command so it logs in as root without a password prompt:

```ini
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin root --noclear %I $TERM
```

### Build it

`pichi build` reads committed git state, so the project must be a git repo with
everything committed:

```sh
git init
pichi update .                 # resolve the base image into pichi.lock
git add -A
git commit -m "my first image"

pichi build . -t hello-shell
```

The build itself runs in a pichi VM: `pichi build` boots the build appliance
from step 3, runs your steps inside it (pichi supplies the network the `dnf`
step needs), and imports the result. On success you'll see
`imported hello-shell:1`. Confirm it:

```sh
pichi images          # hello-shell  latest  ✓ (bootable)
```

### Boot into it

```sh
pichi run -it hello-shell --memory 2g --cpus 2
```

After the boot messages, you land at a root prompt:

```
fedora login: root (automatic login)
[root@fedora ~]#
```

Try `uname -a`, `cat /etc/os-release`, `ls /`. To leave, type `poweroff`, or
press `Ctrl-P Ctrl-Q` to detach and leave the VM running in the background.

---

## Managing VMs

| Command                     | What it does                                                  |
| --------------------------- | ------------------------------------------------------------- |
| `pichi ps`                  | List running VMs (`-a` includes exited, `-q` prints only IDs) |
| `pichi run -it <image:tag>` | Boot and attach to the console                                |
| `pichi run -d <image:tag>`  | Boot in the background; prints a workload ID                  |
| `pichi attach <id>`         | Reconnect to a background VM's console                        |
| `pichi logs <id>`           | Print a VM's console output so far                            |
| `pichi stop <id>`           | Shut a VM down                                                |

A VM keeps running after you close `pichi run`; the monitor holds it open. A VM
you don't stop keeps its hugepages, which starves the next boot with
`Cannot allocate memory`. Stop VMs when you're done:

```sh
for id in $(pichi ps -aq); do pichi stop --time 0 "$id"; done
```

---

## Where to go next

- **Change the image:** edit `pichi.yaml`, add `exec` steps to install packages
  or add files, re-commit, and `pichi build` again.
- **Keep data between boots:** `pichi run --storage-file ~/data.raw ...`
  attaches a disk that survives restarts.
- **Plan format:** [conglobate](https://github.com/pichi-vm/conglobate) owns the
  `pichi.yaml` schema.
- **Command details:** `pichi <command> --help`.
