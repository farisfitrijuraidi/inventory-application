# Game Inventory

A full-stack inventory management web application for tracking video games, genres, and developers, built with Node.js, Express, EJS, PostgreSQL, and vanilla CSS. I created this project as part of The Odin Project's Node.js curriculum to practise building full CRUD workflows, designing relational database schemas with foreign keys, and crafting a responsive dark-mode interface.

**Live Demo:** [Game Inventory](https://game-inventory.farisfitri.tech) *(Note: Hosted on Render's free tier, so the initial page load may take up to 50 seconds if the server has spun down).*

---

## Features

- **Full CRUD Functionality**: Create, read, update, and delete **Genres**, **Developers**, and **Games** across dedicated detail and form pages.
- **Relational PostgreSQL Schema**: Connects to a PostgreSQL database using `node-postgres` (`pg.Pool`), linking games to their respective genres and developers via foreign keys.
- **Safe Deletion Guardrails**: Prevents accidental deletion of a genre or developer if it still has linked games, displaying a clear error alert instructing the user to reassign or delete the linked games first.
- **Server-Side & Client-Side Validation**: Uses `express-validator` on the backend to validate and sanitise inputs, paired with HTML5 constraint validation and real-time CSS feedback (`:user-invalid`) on the frontend.
- **Modular EJS Templating**: Uses reusable partials (`head.ejs`, `navbar.ejs`, `errors.ejs`, and item row partials) to keep markup clean and consistent across all views.
- **Responsive Dark-Mode UI**: Styled with custom CSS variables, Flexbox, CSS Grid, and self-hosted `Alata` and `Instrument Sans` fonts, adapting smoothly across desktop, tablet, and mobile screens.
- **Automated Database Seeding**: Includes a standalone CLI script (`db/populatedb.js`) to create tables and populate starter records in local or cloud databases.

---

## What I Learned

Building a multi-entity inventory app expanded on my earlier Express and PostgreSQL work by introducing relational data management and a cohesive custom frontend.

Key takeaways from this project include:

- **Relational Database Design**: Structuring `genres`, `developers`, and `games` tables with foreign key relationships, and writing `JOIN` queries to display linked records on detail pages.
- **Referential Integrity & User Feedback**: Handling delete constraints gracefully in the controller and returning helpful validation messages instead of letting database errors crash the app.
- **Scalable CSS Architecture**: Using `:root` design tokens for colours, spacing, and typography, scoping class names (such as `.partial-li` and `.form-main`) to avoid style leaks, and using `repeat(auto-fit, minmax(min(100%, 276px), 1fr))` for overflow-safe responsive grids.
- **Self-Hosting Web Fonts**: Serving converted `.woff2` and `.woff` font files from `public/fonts/` with `@font-face` and `font-display: swap`.
- **Production Deployment**: Deploying the Express application on Render with a custom subdomain and connecting it to a hosted PostgreSQL database on Neon using environment variables.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 20.6 or newer recommended for `--env-file-if-exists` support)
- [PostgreSQL](https://www.postgresql.org/) installed locally (or a cloud PostgreSQL connection string)

### Installation and Usage

1. Clone the repository:
   ```bash
   git clone https://github.com/farisfitrijuraidi/inventory-application.git
   cd inventory-application
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Create a local PostgreSQL database (for example, `game_inventory`) and add a `.env` file in the project root with your connection string:
   ```env
   DATABASE_URL=postgresql://<role_name>:<role_password>@localhost:5432/game_inventory
   ```

4. Run the seed script once to create the tables and insert starter genres, developers, and games:
   ```bash
   node db/populatedb.js "postgresql://<role_name>:<role_password>@localhost:5432/game_inventory"
   ```

5. Start the server:
   ```bash
   node --env-file-if-exists=.env --watch app.js
   ```

6. Open your browser and visit the application at `http://localhost:3000/`:
   - `/` — Home page displaying all genres and developers
   - `/genres/new`, `/developers/new`, `/games/new` — Forms to create new records
   - `/genres/:id`, `/developers/:id`, `/games/:id` — Detail pages for individual records
   - `/genres/:id/edit`, `/developers/:id/edit`, `/games/:id/edit` — Forms to update existing records

---

## Acknowledgements

- Based on the [Inventory Application](https://www.theodinproject.com/lessons/node-path-nodejs-inventory-application) project from The Odin Project.
- Built with [Express](https://expressjs.com/), [EJS](https://ejs.co/), [node-postgres](https://node-postgres.com/), and [express-validator](https://express-validator.github.io/).