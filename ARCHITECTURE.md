# CloudPOS Architectural Blueprint (Phase 1)

## 1. Technology Stack & Frontend Strategy

### Frontend Strategy: Single Progressive Web App (PWA)
**Recommendation:** Do NOT build separate native apps for the MVP.
**Why:**
1.  **Speed to Market:** A single codebase (React/TypeScript) covers Desktop, Tablet, and Mobile.
2.  **Frictionless Onboarding:** "Register-and-Use" works best when a user lands on a URL and immediately starts. Installing an APK/IPA is a conversion killer for instant-use tools.
3.  **Modern Web Capabilities:** With Service Workers, we can achieve offline capabilities indistinguishable from native apps.

**Recommended Tech:**
*   **Framework:** React 18+ (Vite for fast builds).
*   **Language:** TypeScript (Strict typing is mandatory for financial apps).
*   **Styling:** Tailwind CSS (Mobile-first utility classes are essential for responsive POS grids).
*   **State Management:** Zustand or TanStack Query (Excellent for syncing server state).

### Backend Strategy
**Recommended Tech:**
*   **Runtime:** Node.js (NestJS framework recommended for strict architecture).
*   **Database:** PostgreSQL.
*   **API:** REST (simpler for public consumption) or tRPC (if full-stack TypeScript mono-repo).

---

## 2. Multi-Tenancy Strategy

**Recommendation:** Option C (Single Database with `tenant_id` + Row Level Security).

**Why:**
*   **Database per Tenant:** Too expensive and operationally complex for a "Free to start" SaaS model with thousands of small shops.
*   **Schema per Tenant:** Migration nightmares when you have 5,000 schemas to update.
*   **Row-Based (Selected):** Highest performance and lowest cost.

**Security Implementation (Crucial):**
To mitigate the "Data Leak" risk, we do **NOT** rely on developers remembering to add `WHERE tenant_id = ?` to every query.
*   **Enforcement:** Use **PostgreSQL Row Level Security (RLS)**.
*   **Mechanism:** The database user creates a session variable `app.current_tenant_id` upon request start. Postgres itself blocks access to rows that do not match.
*   **ORM Level:** If using Prisma/Drizzle, use Middleware/Extensions to inject the `tenant_id` into every query automatically.

---

## 3. Core Database Schema (Draft)

```mermaid
erDiagram
    TENANT ||--|{ USER : "has"
    TENANT ||--|{ PRODUCT : "owns"
    TENANT ||--|{ ORDER : "processes"
    TENANT ||--|{ CATEGORY : "defines"
    
    CATEGORY ||--|{ PRODUCT : "contains"
    ORDER ||--|{ ORDER_ITEM : "includes"
    PRODUCT ||--|{ ORDER_ITEM : "referenced_in"

    TENANT {
        uuid id PK
        string name
        string currency
        timestamp created_at
    }

    USER {
        uuid id PK
        uuid tenant_id FK "RLS Key"
        string email
        string password_hash
        enum role
    }

    PRODUCT {
        uuid id PK
        uuid tenant_id FK "RLS Key"
        uuid category_id FK
        string name
        decimal price
        int stock
    }

    ORDER {
        uuid id PK
        uuid tenant_id FK "RLS Key"
        uuid cashier_id FK
        decimal total_amount
        string status
        timestamp created_at
    }
```

---

## 4. High-Level API Structure

1.  **Auth Domain:**
    *   `POST /auth/register` (Creates Tenant + Admin User)
    *   `POST /auth/login` (Returns JWT with `tenant_id` claim)
    
2.  **Catalog Domain:**
    *   `GET /products` (Scoped to tenant)
    *   `POST /products`
    *   `PATCH /products/:id` (Price updates)
    
3.  **Sales Domain:**
    *   `POST /orders` (Submit a cart, transactional)
    *   `GET /orders` (Sales history)
    *   `GET /stats/daily` (Dashboard aggregation)

---

## 5. Mobile-Specific Considerations

1.  **Offline Mode (Critical):**
    *   The POS must work if WiFi drops.
    *   **Solution:** Use `IndexedDB` on the frontend (via a library like Dexie.js or TanStack Query Persisters).
    *   **Flow:** Add item to cart -> Submit Order -> If Offline, save to `Outbox` queue -> Sync when `window.ononline` fires.

2.  **Touch Targets:**
    *   Minimum touch target size of 44x44px for all POS buttons.
    *   Avoid complex dropdowns; use Bottom Sheets or large Modal grids for selection.

3.  **Payload Optimization:**
    *   Do not send the full product history on load. Use cursor-based pagination for the order history.
    *   The Product Catalog should be cached locally and only updated via a "Delta Sync" (only fetch products changed since `last_sync_timestamp`).
