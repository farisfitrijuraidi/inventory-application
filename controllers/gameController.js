import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { body, validationResult, matchedData, param } from "express-validator";

const validateGame = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Game's name cannot be empty!")
        .isLength({ max: 255 })
        .withMessage(
            "Maximum number of characters allowed for game's name is 255!",
        ),
    body("price_rm")
        .isFloat({ min: 0, max: 99999999.99 })
        .withMessage("Price must be between 0 and 99999999.99!")
        .bail()
        .toFloat(),
    body("release_year")
        .isInt({ min: 1980, max: 2100 })
        .withMessage(
            "Release year must be a valid whole number between 1980 and 2100!",
        )
        .bail()
        .toInt(),
    body("rating_ign")
        .trim()
        .customSanitizer((value) => (value === "" ? null : value)),
    body("rating_ign")
        .optional({ values: "null" }) // this will run first at the start hence the split
        .isFloat({ min: 1, max: 10 })
        .withMessage("Rating must be between 1 and 10!")
        .bail()
        .toFloat(),
    body("stock_amount")
        .isInt({ min: 0, max: 2147483647 })
        .withMessage("Stock amount must be between 0 and 2147483647")
        .bail()
        .toInt(),
    body("genre_id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Pick a valid Genre ID!")
        .bail()
        .toInt(),
    body("developer_id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Pick a valid Developer ID!")
        .bail()
        .toInt(),
];

const validateGameId = [
    param("gameId").isInt({ min: 1, max: 2147483647 }).toInt(),
];

const createGameController = (database) => {
    const getGameDetails = [
        validateGameId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Game Not Found!");
            }
            const { gameId } = matchedData(req);

            const game = await database.getGameDetailsById(gameId);

            if (!game) {
                throw new CustomNotFoundError("Game Not Found!");
            }
            res.render("games/gameDetails", { game });
        },
    ];

    const getNewForm = async (req, res) => {
        const [genres, developers] = await Promise.all([
            database.getAllGenres(),
            database.getAllDevelopers(),
        ]);
        res.render("games/gameForm", { title: "Add Game", genres, developers });
    };

    const postNewForm = [
        validateGame,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                const [genres, developers] = await Promise.all([
                    database.getAllGenres(),
                    database.getAllDevelopers(),
                ]);
                return res.status(400).render("games/gameForm", {
                    title: "Add Game",
                    errors: errors.array(),
                    genres,
                    developers,
                    game: {
                        name: req.body.name,
                        price_rm: req.body.price_rm,
                        release_year: req.body.release_year,
                        rating_ign: req.body.rating_ign,
                        stock_amount: req.body.stock_amount,
                        genre_id: req.body.genre_id,
                        developer_id: req.body.developer_id,
                    },
                });
            }
            const {
                name,
                price_rm,
                release_year,
                rating_ign,
                stock_amount,
                genre_id,
                developer_id,
            } = matchedData(req, {
                includeOptionals: true,
            });
            const errorMessage = [];
            const [duplicateCheck, genreCheck, developerCheck] =
                await Promise.all([
                    database.getGameByNameAndReleaseYear(name, release_year),
                    database.getOneGenreById(genre_id),
                    database.getOneDeveloperById(developer_id),
                ]);
            if (duplicateCheck) {
                errorMessage.push({
                    msg: `${duplicateCheck.name} (${duplicateCheck.release_year}) already exists!`,
                });
            }
            if (!genreCheck) {
                errorMessage.push({
                    msg: `The selected genre does not exist!`,
                });
            }
            if (!developerCheck) {
                errorMessage.push({
                    msg: `The selected developer does not exist!`,
                });
            }
            if (errorMessage.length > 0) {
                const [genres, developers] = await Promise.all([
                    database.getAllGenres(),
                    database.getAllDevelopers(),
                ]);
                return res.status(400).render("games/gameForm", {
                    title: "Add Game",
                    errors: errorMessage,
                    genres,
                    developers,
                    game: {
                        name: req.body.name,
                        price_rm: req.body.price_rm,
                        release_year: req.body.release_year,
                        rating_ign: req.body.rating_ign,
                        stock_amount: req.body.stock_amount,
                        genre_id: req.body.genre_id,
                        developer_id: req.body.developer_id,
                    },
                });
            }
            const game = {
                name,
                price_rm,
                release_year,
                rating_ign,
                stock_amount,
                genre_id,
                developer_id,
            };
            const newGame = await database.insertGame(game);
            res.redirect(`/games/${newGame.id}`);
        },
    ];

    return {
        getGameDetails,
        getNewForm,
        postNewForm,
    };
};

export const gameController = createGameController(db);
