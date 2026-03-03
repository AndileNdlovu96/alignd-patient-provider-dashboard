# Alignd -- Patient & Provider Dashboard

Vue 3 + TypeScript + Pinia implementation of the Alignd assessment.

------------------------------------------------------------------------

## Reviewer Guide

To evaluate the implementation efficiently:

1.  Run locally or via Docker.
2.  Open `/patients`.
3.  Apply filters and search.
4.  Open a patient.
5.  Link providers --- observe optimistic update.
6.  Navigate back and confirm state persists.
7.  Refresh `/patients/:id` --- confirm SPA fallback works.
8.  Run unit tests.

This demonstrates state management integrity, UI reactivity, and
deployment readiness.

------------------------------------------------------------------------

## Features

-   Patient listing with filters & search
-   Patient detail with clinical notes
-   Optimistic provider linking
-   Providers list with filtering
-   Strict TypeScript
-   Unit tests
-   Dockerized build

------------------------------------------------------------------------

## Run Locally

    npm install
    npm run dev

## Run with Docker

    docker compose up --build -d

Visit http://localhost:8080
