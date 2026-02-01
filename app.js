// app.js
const express = require("express");
const session = require("express-session");
const path = require("path");
const axios = require("axios");

const app = express();
const PORT = 3000;

// Налаштування Pug
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// Статичні файли (css, fonts, images тощо)
app.use(express.static(path.join(__dirname, "public")));

// Парсинг форм і JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Сесії (для фаворитів, теми тощо в майбутньому)
app.use(
    session({
        secret: "your-secret-key-change-this-in-production",
        resave: false,
        saveUninitialized: true,
        cookie: { secure: false }, // secure: true тільки якщо HTTPS
    }),
);

// Базовий URL MockAPI
axios.defaults.baseURL = "https://66b1f8e71ca8ad33d4f5f63e.mockapi.io";

// Middleware: визначаємо, чи це HTMX-запит
app.use((req, res, next) => {
    req.isHtmx = req.headers["hx-request"] === "true";
    next();
});

// Головна сторінка
app.get("/", (req, res) => {
    const viewData = {
        title: "TravelTrucks",
        currentPath: req.path,
    };

    if (req.isHtmx) {
        // HTMX → тільки вміст сторінки, без хедера
        res.render("home-content", viewData); // ← новий partial
    } else {
        // Повне завантаження → з layout і хедером
        res.render("home", viewData);
    }
});

// Каталог (повний рендер або фрагмент для HTMX)
app.get("/catalog", async (req, res) => {
    try {
        const filters = req.query;
        const response = await axios.get("/campers", { params: filters });
        const campers = response.data.items || response.data || [];

        const viewData = {
            campers,
            filters,
            title: "Catalog",
            currentPath: req.path,
        };

        if (req.isHtmx) {
            // HTMX → повертаємо тільки вміст списку (без layout)
            res.render("partials/vehicle-list", viewData);
        } else {
            // Повна сторінка
            res.render("catalog", viewData);
        }
    } catch (error) {
        console.error("Помилка завантаження кемперів:", error.message);
        const viewData = {
            campers: [],
            filters: {},
            title: "Catalog",
            currentPath: req.path,
        };

        if (req.isHtmx) {
            res.render("partials/vehicle-list", viewData);
        } else {
            res.render("catalog", viewData);
        }
    }
});

// Детальна сторінка кемпера
app.get("/catalog/:id", async (req, res) => {
    try {
        const response = await axios.get(`/campers/${req.params.id}`);
        const camper = response.data;

        res.render("camper-details", {
            camper,
            title: camper.name || "Camper Details",
            currentPath: req.path,
        });
    } catch (error) {
        console.error("Помилка завантаження кемпера:", error.message);
        res.status(404).render("error", {
            message: "Кемпер не знайдено",
            title: "Помилка",
        });
    }
});

// Сторінка обраного (поки заглушка)
app.get("/favorites", (req, res) => {
    const favorites = req.session.favorites || []; // або fetch повних даних за ID

    const viewData = {
        favorites,
        title: "Favorites",
        currentPath: req.path,
    };

    if (req.isHtmx) {
        // HTMX-запит → тільки вміст
        res.render("favorites-content", viewData);
    } else {
        // Повне завантаження сторінки → з layout і хедером
        res.render("favorites", viewData);
    }
});

// Заглушка для помилок
app.use((req, res) => {
    res.status(404).render("error", {
        message: "Сторінку не знайдено",
        title: "404",
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
    console.log("Режим розробки: npm run dev");
});
