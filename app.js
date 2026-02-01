const express = require("express");
//const session = require("express-session");
const axios = require("axios");
const path = require("path");

const app = express();

// Налаштування Pug
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// Статичні файли (CSS, images, JS)
app.use(express.static(path.join(__dirname, "public")));

// Парсинг форм (для фільтрів, бронювання)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Сесії для фаворитів
// app.use(
//     session({
//         secret: "your-secret-key", // Зміні на щось унікальне
//         resave: false,
//         saveUninitialized: true,
//     }),
// );

axios.defaults.baseURL = "https://66b1f8e71ca8ad33d4f5f63e.mockapi.io";

// Роути
app.get("/", (req, res) => {
    res.render("home", { title: "TravelTrucks" });
});

app.get("/catalog", async (req, res) => {
    try {
        const filters = req.query;
        const { data } = await axios.get("/campers", { params: filters });
        res.render("catalog", {
            campers: data.items || [],
            filters,
            title: "Catalog",
        });
    } catch (err) {
        res.render("catalog", { campers: [], filters: {}, title: "Catalog" });
    }
});

app.post("/catalog", async (req, res) => {
    // Для HTMX: Оновлення списку після фільтрів
    const filters = req.body;
    const { data } = await axios.get("/campers", { params: filters });
    res.render("partials/vehicle-list", { campers: data.items || [] });
});

app.get("/catalog/:id", async (req, res) => {
    try {
        const { data } = await axios.get(`/campers/${req.params.id}`);
        res.render("camper-details", { camper: data, title: data.name });
    } catch (err) {
        res.render("error", { message: "Camper not found" });
    }
});

app.get("/favorites", (req, res) => {
    const favorites = req.session.favorites || [];
    // Тут потрібно fetch кемперів по ID з favorites (з MockAPI)
    // Для простоти: res.render('favorites', { favorites, title: 'Favorites' });
});

app.post("/favorites/toggle", (req, res) => {
    // Логіка toggle фаворита (оновлює сесію і повертає HTMX-фрагмент, наприклад іконку серця)
    const camperId = req.body.id;
    let favorites = req.session.favorites || [];
    if (favorites.includes(camperId)) {
        favorites = favorites.filter((id) => id !== camperId);
    } else {
        favorites.push(camperId);
    }
    req.session.favorites = favorites;
    // Поверни оновлений HTML для іконки (наприклад, res.send('<svg>оновлена іконка</svg>'));
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
