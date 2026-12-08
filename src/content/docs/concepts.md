---
title: "Concepts: what's inside a pichi image"
description: "The parts of a pichi OCI image — carapace, PMI, bootconfig, and requirements — and what pichi verifies today."
order: 2
---

# Concepts: what's inside a pichi image

A pichi image is a single OCI artifact that carries everything needed to boot a
VM: its filesystem, its kernel, its boot settings, and the resources it asks the
launcher for. This page names those parts so the rest of the docs can refer to
them.

> New to pichi? Start with the
> [getting started guide](../getting-started/) and come back here when you
> want to know what you built.

## The parts of an image

| Part             | Role                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Carapace**     | Read-only root filesystem. A stack of scutes combines a base image and your changes into one integrity-protected block device. |
| **PMI**          | Boot payload. The kernel and initramfs travel with the image, so the guest brings its own boot environment.                    |
| **Bootconfig**   | Boot settings. Kernel and early-userspace settings accompany the payload.                                                      |
| **Requirements** | Launch configuration. The image declares the CPU, memory, storage, and interface it needs from the launcher.                   |

Because all four live in one artifact, the thing you pull is the thing that
boots — there is no separate kernel to match or disk image to attach.

## What pichi verifies today

- Builds start from a committed recipe and locked base images, so a build is
  reproducible from recorded state.
- Source-commit annotations and image digests are inspectable on a built image.
- Read-only image blocks are validated through `dm-verity`.

Block integrity is not the same as runtime attestation or protection from a
malicious host. Those are different properties.

## What is planned

Runtime attestation and confidential-computing support are the next part of the
design. They are **not implemented yet** — follow
[development on GitHub](https://github.com/pichi-vm) to track progress.
