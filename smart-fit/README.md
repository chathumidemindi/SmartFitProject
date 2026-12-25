# SmartFit Frontend

Personalized fashion ecommerce experience with a virtual try-on, rule-based outfit scoring, and full shopping flow.

## Features

- Page routing across Home, Menswear, Womenswear, Smart Fit, Cart, Checkout, Payment, and Login.
- Virtual try-on that maps skin tone and body type to curated avatar assets and surfaces deterministic compatibility scores.
- Rule engine with documented weights for body fit, skin tone palette, and silhouette affinity.
- Cart context with quantity management, order summary, and checkout gating on mock authentication.
- Express prototype API integration layer ready via services abstraction (`services/`).
- Neutral fashion UI with beige, brown, and burnt orange palette plus responsive layouts.

## Frontend Setup

```bash
cd smart-fit
npm install
npm start
```

The app runs on http://localhost:3000/. Set `REACT_APP_API_BASE_URL` to point at the prototype backend if desired (default assumes http://localhost:5000/api).

### Testing

```bash
npm test -- --watchAll=false
```

Coverage focuses on the rule-engine helpers and cart reducer.

## Backend Prototype

Node Express server that exposes static JSON for avatars and clothes plus a mock login endpoint.

```bash
cd backend
npm install
npm start
```

Endpoints:

- `GET /health` – uptime check.
- `GET /api/clothes?gender=men&category=tops` – filtered garments.
- `GET /api/clothes/:id` – clothing detail.
- `GET /api/avatars?skinTone=medium&bodyType=curvy` – avatar lookup.
- `POST /api/login` – mock authentication (name + email).

Keep CORS open for localhost development only; tighten before deploying.

## Project Structure Highlights

- `components/` – layout, catalog cards, avatar, forms, progress bar.
- `context/` – cart and auth providers (React Context).
- `data/` – placeholder data aligned with backend JSON.
- `pages/` – routed views matching the SmartFit journey.
- `services/` – API client abstractions for future backend swap.
- `utils/ruleEngine.js` – documented scoring rules and helpers.

## Future Enhancements

- Replace static JSON with database-backed API.
- Integrate real payment provider and shipping quotes.
- Expand recommendation rules with contextual signals.
- Add richer user profiles and persistent authentication.
