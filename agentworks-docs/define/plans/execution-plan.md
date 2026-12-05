# Execution Plan — Take Ownership Web Shop

## Analysis Summary

| Field | Value |
|---|---|
| Project type | Greenfield |
| Complexity | Moderate |
| Risk level | Low — stack fixed, no existing code to break |
| Rollback | Easy — git reset |
| Units of work | 1 (split into 2 parallel sub-tracks inside Implementation) |

### Change Impact Assessment
| Area | Impact |
|---|---|
| User-facing | Yes — full storefront + admin UI |
| Structural | Yes — new project from scratch |
| Data model | Yes — Product, Order, OrderLine tables |
| API | Yes — new REST endpoints |
| NFR | N/A — stack fixed by rules |

---

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan\nCOMPLETED"]
        CA["Codebase Analysis\nSKIPPED"]
        RA["Requirements Analysis\nCOMPLETED"]
        US["User Stories\nSKIPPED"]
        DP["Delivery Planning\nCOMPLETED"]
        SD["Solution Design\nSKIPPED"]
        WB["Work Breakdown\nSKIPPED"]
    end

    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design\nSKIPPED"]
        NFR["Non-Functional Req\nSKIPPED"]
        NFRD["NFR Design\nSKIPPED"]
        ID["Infrastructure Design\nSKIPPED"]
        IMPL["Implementation\nEXECUTE"]
        BV["Build and Verify\nEXECUTE"]
    end

    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate\nPLACEHOLDER"]
    end

    Start --> WS
    WS --> RA
    RA --> DP
    DP --> IMPL
    IMPL --> BV
    BV --> End(["Complete"])

    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style SD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style WB fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style NFR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style NFRD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

**Text alternative:**
```
DEFINE PHASE
  Workspace Scan      COMPLETED
  Codebase Analysis   SKIPPED (Greenfield)
  Requirements        COMPLETED
  User Stories        SKIPPED (90-min constraint)
  Delivery Planning   COMPLETED
  Solution Design     SKIPPED (no new components to design)
  Work Breakdown      SKIPPED (1 unit, split inside Implementation)

DELIVER PHASE
  Functional Design          SKIPPED (simple CRUD + rules)
  Non-Functional Req         SKIPPED (stack fixed)
  NFR Design                 SKIPPED (stack fixed)
  Infrastructure Design      SKIPPED (stack fixed)
  Implementation             EXECUTE  <-- next
  Build and Verify           EXECUTE

OPERATE PHASE
  Operate   PLACEHOLDER
```

---

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan — COMPLETED
- [x] Codebase Analysis — SKIPPED (Greenfield, no existing code)
- [x] Requirements Analysis — COMPLETED
- [x] User Stories — SKIPPED (90-min constraint, requirements are clear)
- [x] Delivery Planning — COMPLETED
- [x] Solution Design — SKIPPED (stack fixed; components obvious from requirements)
- [x] Work Breakdown — SKIPPED (single unit; split is handled inside Implementation plan)

### DELIVER PHASE
- [x] Functional Design — SKIPPED (CRUD + simple shipping/stock rules need no detailed design doc)
- [x] Non-Functional Requirements — SKIPPED (per user instruction; stack fixed by tech rules)
- [x] Non-Functional Requirements Design — SKIPPED (per user instruction)
- [x] Infrastructure Design — SKIPPED (per user instruction; SQLite + FastAPI + Vite are fixed)
- [ ] Implementation — **EXECUTE** (1 unit, 2 parallel sub-tracks — see below)
- [ ] Build and Verify — **EXECUTE**

### OPERATE PHASE
- [ ] Operate — PLACEHOLDER

---

## Implementation Unit: take-ownership-unit

### Sub-track A — Backend + Admin (Member 1)
Owns: `backend/`, `pyproject.toml`, `uv.lock`, `seed.py`, `backend/tests/`

**Steps:**
1. Bootstrap FastAPI app (`backend/app/main.py`, `db.py`)
2. SQLAlchemy models + schema migrations (Product, Order, OrderLine tables)
3. Auto-seed on empty DB from `seed/seed-products.json` (run `seed.py`)
4. `npm run seed` script wires to `seed.py`
5. Product API endpoints (list with search/filter, get one, create, update)
6. Order API endpoints (create order with stock guard, list orders)
7. Shipping rule in `backend/app/rules/shipping.py` — pytest coverage
8. Stock rule in `backend/app/rules/stock.py` — pytest coverage
9. Serve `seed/images/` as static files
10. Admin API: products CRUD, orders list

### Sub-track B — Storefront (Member 2)
Owns: `frontend/`, `package.json` (root), `e2e/`

**Steps:**
1. Bootstrap Vite + React + TypeScript app in `frontend/`
2. Root `package.json` with `dev`, `seed`, `test` scripts + workspace config
3. Brand setup: Google Fonts (Instrument Sans, Instrument Serif, JetBrains Mono), CSS variables from `docs/BRAND.md`
4. Shared components: Header (cart count), GradeBadge, BatteryBar, MoneyDisplay
5. `frontend/src/api.ts` — typed wrappers for every backend endpoint
6. Home page: product grid, search input, category filter, grade filter, sold-out badge
7. Product detail page: photo, description, grade + meaning, battery bar, qty picker, Add to Cart
8. Cart page: line items, qty change, remove, subtotal + shipping + total
9. Checkout page + Confirmation page
10. Vitest unit tests for MoneyDisplay, GradeBadge, cart logic
11. Playwright e2e test (`e2e/`) for full buy flow

### Integration Point
Both tracks share the backend base URL (`http://localhost:8000`). Member 2 starts with mock data (`api.ts` stub) and switches to live calls once Member 1's endpoints are up.

---

## Estimated Timeline (90 min total)

| Time | Activity |
|---|---|
| 0–5 min | Both: `npm install`, verify dev server starts |
| 5–45 min | Parallel: Member 1 builds backend; Member 2 builds storefront |
| 45–60 min | Integration: wire `api.ts` to live backend, smoke test buy flow |
| 60–75 min | Tests: pytest + Vitest + Playwright; fix failures |
| 75–85 min | Extras if time allows (cart persistence, validation) |
| 85–90 min | Write `SUBMISSION.md`, final `npm test` pass |

---

## Success Criteria
- `npm install` → `npm run dev` → Home page shows 10 devices
- Search, filter, buy flow, admin CRUD all work
- `npm run seed` resets data; restart retains data
- `npm test` passes (Vitest + pytest + Playwright)
- Brand applied (fonts, Sea Green primary, correct surfaces)
