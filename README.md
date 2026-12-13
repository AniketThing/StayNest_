<div align="center">

# 🏡 StayNest

### A full-stack property listing platform inspired by modern vacation rental marketplaces

Discover stays · Publish listings · Upload photos · Share reviews

<br/>

[**🌐 Live Demo**](https://staynest-igk0.onrender.com/) &nbsp;•&nbsp; [**💻 Source Code**](https://github.com/AniketThing/StayNest_) &nbsp;•&nbsp; [**👨‍💻 GitHub**](https://github.com/AniketThing) &nbsp;•&nbsp; [**🔗 LinkedIn**](https://www.linkedin.com/in/aniket-kale-841b97285/)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#-project-structure)
- [API Routes](#-api-routes)
- [Getting Started](#-getting-started)
- [Deployment](#deployment)
- [Security Practices](#-security-practices)
- [Key Learnings](#-key-learnings)
- [Roadmap](#roadmap)
- [Contributing](#-contributing)
- [Contact](#-contact)

---

## 🌟 Overview

**StayNest** connects travelers with unique places to stay and gives hosts a simple way to publish and manage their properties. It is built on the **MVC pattern** with server-side rendering, and combines session-based authentication, cloud image storage, interactive maps, and a responsive interface.

| 🔐 Secure | ☁️ Cloud-Ready | 🗺️ Location-Aware | 📱 Responsive |
| :--- | :--- | :--- | :--- |
| Passport.js authentication with MongoDB-backed sessions | Cloudinary image storage and MongoDB Atlas | Interactive maps for every listing | Bootstrap 5 responsive UI |

> [!NOTE]
> The live demo runs on Render's free tier, so the first request may take a few seconds while the server wakes up.

### 🎯 Project Highlights

- Complete **CRUD** workflow with **owner-based authorization**
- **Session-based authentication** persisted in MongoDB
- **Cloud image uploads** with Multer and Cloudinary
- **Geolocation and maps** powered by Mapbox
- **Search and category filters** for quick discovery
- **Centralized error handling** with custom utilities
- **Deployed** on Render with continuous deployment from GitHub

---

## ✨ Features

| | Feature | Description |
| :-: | :--- | :--- |
| 🔐 | **Authentication** | Signup, login, and logout powered by Passport.js Local Strategy |
| 🍪 | **Session Management** | Persistent sessions via Express Session and MongoDB Store |
| 🏠 | **Listings (CRUD)** | Create, view, update, and delete property listings |
| 🛡️ | **Authorization** | Only a listing's owner can edit or delete their properties |
| 🔎 | **Search** | Find stays by title, location, or country |
| 🏷️ | **Category Filters** | Browse listings by property category |
| ⭐ | **Reviews & Ratings** | Authenticated users can post and delete reviews with star ratings |
| 🖼️ | **Image Uploads** | Property photos stored on Cloudinary through Multer |
| 🗺️ | **Interactive Maps** | Property locations displayed with Mapbox |
| 💬 | **Flash Messages** | Success and error feedback using Connect Flash |
| 🚨 | **Error Handling** | Centralized handling with custom `ExpressError` and `wrapAsync` utilities |
| 📱 | **Responsive Design** | Bootstrap 5, EJS, and custom CSS |

---

## 🧱 Architecture

### Request Flow

```mermaid
flowchart LR
    A[Browser] -->|HTTP Request| B[Express Server - App.js]
    B --> C{Middleware}
    C -->|Session + Passport| D[Auth Check]
    C -->|Multer| E[Image Upload]
    D --> F[Routes - listing, review, user]
    E --> G[(Cloudinary)]
    F --> H[Mongoose Models]
    H --> I[(MongoDB Atlas)]
    F --> J[EJS Views]
    J -->|Rendered HTML| A
```

### Data Model

```mermaid
erDiagram
    USER ||--o{ LISTING : owns
    USER ||--o{ REVIEW : writes
    LISTING ||--o{ REVIEW : receives

    USER {
        string username
        string email
    }
    LISTING {
        string title
        string description
        object image
        number price
        string location
        string country
        string category
    }
    REVIEW {
        string comment
        number rating
        date createdAt
    }
```

---

<a id="tech-stack"></a>

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Backend** | Node.js · Express.js |
| **Frontend** | EJS · EJS-Mate · HTML5 · CSS3 · JavaScript |
| **UI** | Bootstrap 5 · Font Awesome |
| **Database** | MongoDB Atlas · Mongoose |
| **Auth & Sessions** | Passport.js · Passport Local · Express Session · Connect Mongo |
| **Media & Maps** | Cloudinary · Multer · Mapbox |
| **DevOps** | Render · Git · GitHub |

---

## 📁 Project Structure

<details>
<summary><b>Click to expand</b></summary>

```text
StayNest/
├── init/                  # Database seeding scripts
│   ├── data.js
│   └── index.js
├── models/                # Mongoose schemas
│   ├── listing.js
│   ├── review.js
│   └── user.js
├── routes/                # Express route handlers
│   ├── listing.js
│   ├── review.js
│   └── user.js
├── utils/                 # Reusable helpers
│   ├── ExpressError.js
│   └── wrapAsync.js
├── views/                 # EJS templates
│   ├── includes/
│   ├── layouts/
│   ├── listings/
│   ├── users/
│   ├── home.ejs
│   ├── about.ejs
│   ├── support.ejs
│   └── error.ejs
├── public/                # Static assets
│   ├── css/
│   └── Js/
├── middleware.js          # Auth & authorization middleware
├── cloudconfig.js         # Cloudinary configuration
├── App.js                 # Application entry point
└── package.json
```

</details>

---

## 🔀 API Routes

<details>
<summary><b>Click to expand</b></summary>

### Listings

| Method | Route | Description | Auth |
| :-: | :--- | :--- | :-: |
| `GET` | `/listings` | View all listings (supports search and category filter) | ❌ |
| `GET` | `/listings/new` | Show new listing form | ✅ |
| `POST` | `/listings` | Create a listing | ✅ |
| `GET` | `/listings/:id` | View a single listing | ❌ |
| `GET` | `/listings/:id/edit` | Show edit form | ✅ Owner |
| `PUT` | `/listings/:id` | Update a listing | ✅ Owner |
| `DELETE` | `/listings/:id` | Delete a listing | ✅ Owner |

### Reviews

| Method | Route | Description | Auth |
| :-: | :--- | :--- | :-: |
| `POST` | `/listings/:id/reviews` | Add a review | ✅ |
| `DELETE` | `/listings/:id/reviews/:reviewId` | Delete a review | ✅ Author |

### Users

| Method | Route | Description |
| :-: | :--- | :--- |
| `GET` / `POST` | `/signup` | Register a new user |
| `GET` / `POST` | `/login` | Log in |
| `GET` | `/logout` | Log out |

> Routes above follow the standard RESTful layout. Adjust them if your paths differ.

</details>

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Purpose |
| :--- | :--- |
| [Node.js](https://nodejs.org/) v18+ | Runtime |
| [MongoDB Atlas](https://www.mongodb.com/atlas) cluster | Database |
| [Cloudinary](https://cloudinary.com/) account | Image storage |
| [Mapbox](https://www.mapbox.com/) public token | Maps |

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/AniketThing/StayNest_.git

# 2. Move into the project directory
cd StayNest_

# 3. Install dependencies
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
ATLASDB_URL=your_mongodb_atlas_connection_string
SECRET=your_session_secret
MAP_TOKEN=your_mapbox_public_token

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
```

<details>
<summary><b>Environment variable reference</b></summary>

| Variable | Description |
| :--- | :--- |
| `ATLASDB_URL` | MongoDB Atlas connection string |
| `SECRET` | Secret used to sign session cookies |
| `MAP_TOKEN` | Mapbox public access token |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |

</details>

> [!CAUTION]
> Never commit your `.env` file or expose private API credentials. Confirm it is listed in `.gitignore`.

### Run the App

```bash
# Optional: seed the database with sample listings
node init/index.js

# Start the server
npm start
```

Then open **http://localhost:3000** in your browser. 🎉

---

<a id="deployment"></a>

## ☁️ Deployment

StayNest is deployed on [**Render**](https://render.com/) and linked to GitHub, so every push to the main branch triggers a fresh build.

<details>
<summary><b>Deploy your own copy</b></summary>

1. Push the project to your GitHub account.
2. On Render, create a new **Web Service** and connect the repository.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add every environment variable from the Configuration section in Render's **Environment** tab.
5. Deploy and visit the generated URL.

</details>

---

## 🔒 Security Practices

- Passwords are **salted and hashed** by Passport-Local-Mongoose, never stored in plain text
- Sessions are **stored server-side** in MongoDB and signed with a secret
- **Authorization middleware** restricts edit and delete actions to the resource owner
- Secrets and API keys are kept in **environment variables**
- Centralized error handling prevents leaking raw stack traces to users

---

## 📚 Key Learnings

- Structuring a Node.js app with the **MVC pattern**
- Implementing **authentication vs. authorization** correctly
- Handling **file uploads** and cloud storage in production
- Integrating **third-party APIs** (Mapbox, Cloudinary)
- Writing **reusable middleware** and error-handling utilities
- Deploying and maintaining an app with **CI-style auto-deploys** on Render

---

<a id="roadmap"></a>

## 🗺️ Roadmap

- [x] User authentication and sessions
- [x] Listing CRUD with owner authorization
- [x] Reviews and ratings
- [x] Cloud image uploads
- [x] Search and category filters
- [x] Interactive maps
- [ ] Booking and availability calendar
- [ ] Wishlist / favorites
- [ ] Price and rating filters
- [ ] Multiple images per listing
- [ ] User profile pages
- [ ] Payment integration

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Feel free to check the [issues page](https://github.com/AniketThing/StayNest_/issues).

```bash
# 1. Fork the repository, then create a branch
git checkout -b feature/your-feature-name

# 2. Commit your changes
git commit -m "Add your feature"

# 3. Push to your branch
git push origin feature/your-feature-name
```

Then open a **Pull Request** describing your changes.

---

## 📬 Contact

<div align="center">

**Aniket Kale**
*Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-AniketThing-181717?style=for-the-badge&logo=github)](https://github.com/AniketThing)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aniket%20Kale-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/aniket-kale-841b97285/)

🌐 **Live Project:** [staynest-igk0.onrender.com](https://staynest-igk0.onrender.com/)
💻 **Repository:** [github.com/AniketThing/StayNest_](https://github.com/AniketThing/StayNest_)

<br/>

⭐ **If you find StayNest useful, please consider giving it a star.** ⭐

</div>
