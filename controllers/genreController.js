import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { body, validationResult, matchedData, param } from "express-validator";

const validateGenre = [
    body("label")
        .trim()
        .notEmpty()
        .withMessage("Genre cannot be empty!")
        .isLength({ max: 255 })
        .withMessage("Maximum number of characters allowed is 255!"),
];

const validateGenreId = [
    param("genreId").isInt({ min: 1, max: 2147483647 }).toInt(),
];

const createGenreController = (database) => {
    const getGenre = [
        validateGenreId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Genre Not Found!");
            }
            const { genreId } = matchedData(req);

            const [genre, genreGames] = await Promise.all([
                database.getOneGenreById(genreId),
                database.getGamesByGenreId(genreId),
            ]);
            if (!genre) {
                throw new CustomNotFoundError("Genre Not Found!");
            }
            res.render("genres/genreDetails", { genre, genreGames });
        },
    ];

    const getNewForm = (req, res) => {
        res.render("genres/genreForm", { title: "Add Genre" });
    };

    const postNewForm = [
        validateGenre,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).render("genres/genreForm", {
                    title: "Add Genre",
                    errors: errors.array(),
                    genre: { label: req.body.label },
                });
            }
            const { label } = matchedData(req);
            const duplicateLabel = await database.getGenreByLabel(label);
            if (duplicateLabel) {
                return res.status(400).render("genres/genreForm", {
                    title: "Add Genre",
                    errors: [
                        { msg: `${duplicateLabel.label} already exists!` },
                    ],
                    genre: { label: req.body.label },
                });
            }
            await database.insertGenre(label);
            res.redirect("/");
        },
    ];

    return {
        getGenre,
        getNewForm,
        postNewForm,
    };
};

export const genreController = createGenreController(db);
