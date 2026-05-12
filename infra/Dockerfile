ARG NOMAD_FAIR_PLATFORM=linux/amd64

FROM --platform=${NOMAD_FAIR_PLATFORM} ghcr.io/astral-sh/uv:0.9-python3.13-bookworm-slim AS base

USER root

ENV UV_SYSTEM_PYTHON=true

WORKDIR /app

RUN apt-get update \
 && apt-get install --yes --quiet --no-install-recommends \
      libgomp1 \
      libmagic1 \
      file \
      gcc \
      build-essential \
      curl \
      zip \
      unzip \
      git \
 && rm -rf /var/lib/apt/lists/*

 # Create a non-privileged user that the frenrug will run under.
 # See https://docs.docker.com/develop/develop-images/dockerfile_best-practices/#user
 ARG UID=1000
 RUN adduser \
     --disabled-password \
     --gecos "" \
     --shell "/sbin/nologin" \
     --uid "${UID}" \
     nomad

RUN chown nomad:1000 /app \
 && install --directory --owner nomad --group 1000 data
COPY --chown=nomad:1000 nomad.yaml .
COPY --chown=nomad:1000 data/upload-navigation.zip data/
COPY --chown=nomad:1000 . .

ENV SETUPTOOLS_SCM_PRETEND_VERSION_FOR_NOMAD_GUI=0.0

RUN uv pip install "." --group test

RUN python \
     compress_upload.py \
     "src/nomad_gui/example_uploads/layout_demonstration" \
     --upload-name layout_demonstration.zip \
     --ignore-path-prefix

# revert back to nomad user
USER nomad
