# Architecture & System Design

This document describes the architectural structure, design rationale,
and state management philosophy of the application.

------------------------------------------------------------------------

## Architectural Philosophy

The application is structured around a clear separation of concerns:

-   **Views are declarative and thin**
-   **Pinia store acts as the single source of truth**
-   **Business logic lives in explicit store actions**
-   **Derived state is exposed through getters**
-   **UI never mutates canonical state directly**

This ensures predictability, testability, and maintainability.

------------------------------------------------------------------------

## State Ownership & Bootstrap Strategy

The Pinia store owns:

-   Patients
-   Providers
-   Filters
-   Derived selectors
-   Linking logic

The store bootstraps only once per session to prevent overwriting
optimistic updates during navigation.

This prevents state regression when navigating between routes.

------------------------------------------------------------------------

## Optimistic Update Pattern

Provider linking updates both sides of the relationship:

-   `patient.providers`
-   `patient.providerCount`
-   `provider.patientCount`

UI updates immediately via reactivity.

In a production environment, rollback logic would wrap API calls with
error handling.

------------------------------------------------------------------------

## Safe Data Mutation

Sorting clinical notes uses:

    [...notes].sort(...)

We clone before sorting to avoid mutating store arrays, preserving
predictable reactivity.

------------------------------------------------------------------------

## Docker Architecture

Multi-stage build:

1.  Node (Vite build)
2.  Nginx (static SPA serving)

SPA routing fallback:

    try_files $uri $uri/ /index.html;

Build-time configuration is supported via `VITE_*` Docker build args.
