<div align="center">

# 🏡 StayNest

### Find Your Perfect Stay

A full-stack property listing platform inspired by modern vacation rental marketplaces.
Explore stays, create listings, upload photos, and share reviews, all in one place.

<br/>

[![Live Demo](https://img.shields.io/badge/Live%20Demo-StayNest-FF385C?style=for-the-badge&logo=render&logoColor=white)](https://staynest-igk0.onrender.com)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/AniketThing/StayNest_)

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-B4CA65?style=flat-square&logo=ejs&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap%205-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Mapbox](https://img.shields.io/badge/Mapbox-000000?style=flat-square&logo=mapbox&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?style=flat-square&logo=render&logoColor=black)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [Key Features](#-key-features)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Author](#-author)

---

## 🌟 Overview

**StayNest** lets travelers discover places to stay and lets hosts list their own properties. It follows the **MVC pattern** with server-side rendering (EJS), secure session-based authentication, cloud image storage, and interactive maps.

> 🔗 **Try it live:** [staynest-igk0.onrender.com](https://staynest-igk0.onrender.com)
>
> ⏳ *Hosted on Render's free tier, so the first load may take a few seconds while the server wakes up.*

---

## 📸 Screenshots

<!-- Replace the paths below with your own screenshots (e.g. /public/screenshots/home.png) -->

| Home Page | Listing Details |
|:---:|:---:|
| ![Home](./public/screenshots/home.png) | ![Listing](./public/screenshots/listing.png) |

| Search & Filters | Reviews & Map |
|:---:|:---:|
| ![Search](./public/screenshots/search.png) | ![Reviews](./public/screenshots/reviews.png) |

---

## ✨ Key Features

### 🔐 Authentication & Security
- Secure **Signup, Login and Logout** with Passport.js (Local Strategy)
- Persistent sessions via **Express Session** backed by **MongoDB Store**
- **Authorization:** only listing owners can edit or delete their listings

### 🏠 Property Listings
- Full **CRUD** for listings (Create, Read, Update, Delete)
- **Cloud image uploads** using Multer and Cloudinary
- **Interactive maps** showing each property's location

### 🔎 Discovery
- **Search** by title, location, or country
- **Category filters** for quick browsing

### ⭐ Reviews & Ratings
- Authenticated users can **post and delete reviews** with star ratings

### 🧰 Developer Experience & UX
- **Flash notifications** for success and error feedback
- **Centralized error handling** with custom `ExpressError` and `wrapAsync` utilities
- **Responsive UI** built with Bootstrap 5, EJS, and custom CSS

---

## 🛠️ Tech Stack

| Category | Technologies |
|:---|:---|
| **Backend** | Node.js, Express.js |
| **Frontend** | EJS, HTML5, CSS3, JavaScript |
| **UI Framework** | Bootstrap 5, Font Awesome |
| **Database** | MongoDB Atlas, Mongoose |
| **Authentication** | Passport.js, Passport Local |
| **Sessions** | Express Session, Connect Mongo |
| **Image Storage** | Cloudinary, Multer |
| **Templating** | EJS, EJS-Mate |
| **Maps** | Mapbox |
| **Deployment** | Render |
| **Version Control** | Git, GitHub |

---

## 📁 Project Structure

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

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A [Cloudinary](https://cloudinary.com/) account
- A [Mapbox](https://www.mapbox.com/) public access token

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/AniketThing/StayNest_.git
cd StayNest_
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file in the project root (see the table below).

**4. (Optional) Seed the database**

```bash
node init/index.js
```

**5. Start the application**

```bash
npm start
```

Open your browser at **http://localhost:3000** 🎉

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
ATLASDB_URL=your_mongodb_atlas_connection_string
SECRET=your_session_secret
MAP_TOKEN=your_mapbox_public_token

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
```

| Variable | Description |
|:---|:---|
| `ATLASDB_URL` | MongoDB Atlas connection string |
| `SECRET` | Secret used to sign session cookies |
| `MAP_TOKEN` | Mapbox public access token |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |

> ⚠️ **Never commit your `.env` file** or expose private credentials. Make sure it is listed in `.gitignore`.

---

## ☁️ Deployment

StayNest is deployed on **Render** and connected to GitHub for continuous deployment. Every push to the main branch triggers a new build.

To deploy your own copy:

1. Push the project to GitHub.
2. Create a new **Web Service** on [Render](https://render.com/) and connect the repository.
3. Set the build command to `npm install` and the start command to `npm start`.
4. Add all environment variables from the table above in Render's dashboard.

---

## 🗺️ Roadmap

- [ ] Booking and availability calendar
- [ ] Wishlist / favorites
- [ ] Price and rating filters
- [ ] Multiple images per listing
- [ ] User profile pages
- [ ] Payment integration

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 👨‍💻 Author

**Aniket Kale**

[![GitHub](https://img.shields.io/badge/GitHub-AniketThing-181717?style=for-the-badge&logo=github)](https://github.com/AniketThing)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aniket%20Kale-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/aniket-kale-841b97285/)

---

<div align="center">

⭐ **If you find this project useful, please consider giving it a star!** ⭐

**StayNest – Find Your Perfect Stay! 🏡**

</div>
