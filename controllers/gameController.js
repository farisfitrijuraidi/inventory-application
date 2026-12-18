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
        .withMessage("Stock amount must be between 0 and 2147483647!")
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
    const errorMsgRender = async (
        title,
        error,
        response,
        request,
        actionUrl,
    ) => {
        const [genres, developers] = await Promise.all([
            database.getAllGenres(),
            database.getAllDevelopers(),
        ]);
        return response.status(400).render("games/gameForm", {
            title: title,
            errors: error,
            genres,
            developers,
            game: {
                name: request.body.name,
                price_rm: request.body.price_rm,
                release_year: request.body.release_year,
                rating_ign: request.body.rating_ign,
                stock_amount: request.body.stock_amount,
                genre_id: request.body.genre_id,
                developer_id: request.body.developer_id,
            },
            formAction: actionUrl,
        });
    };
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
            res.render("games/gameDetails", {
                game,
                formAction: `${gameId}/edit`,
                deleteAction: `${gameId}/delete`,
            });
        },
    ];

    const getNewForm = async (req, res) => {
        const [genres, developers] = await Promise.all([
            database.getAllGenres(),
            database.getAllDevelopers(),
        ]);
        res.render("games/gameForm", {
            title: "Add Game",
            genres,
            developers,
            formAction: "new",
        });
    };

    const postNewForm = [
        validateGame,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return await errorMsgRender(
                    "Add Game",
                    errors.array(),
                    res,
                    req,
                    "new",
                );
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
                return await errorMsgRender(
                    "Add Game",
                    errorMessage,
                    res,
                    req,
                    "new",
                );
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

    const getUpdateForm = [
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
            const [genres, developers] = await Promise.all([
                database.getAllGenres(),
                database.getAllDevelopers(),
            ]);
            const { game_name: name, ...rest } = game;
            const updatedGame = { name, ...rest };

            res.render("games/gameForm", {
                title: "Update Game",
                game: updatedGame,
                genres,
                developers,
                formAction: `${gameId}/edit`,
            });
        },
    ];

    const postUpdateForm = [
        validateGameId,
        validateGame,
        async (req, res) => {
            const errors = validationResult(req);
            const allErrors = errors.array();
            const idErrors = allErrors.filter(
                (err) => err.location === "params",
            );
            const bodyErrors = allErrors.filter(
                (err) => err.location === "body",
            );

            if (idErrors.length > 0) {
                throw new CustomNotFoundError("Game Not Found!");
            }
            const { gameId } = matchedData(req);
            const game = await database.getGameDetailsById(gameId);

            if (!game) {
                throw new CustomNotFoundError("Game Not Found!");
            } else if (bodyErrors.length > 0) {
                return await errorMsgRender(
                    "Update Game",
                    bodyErrors,
                    res,
                    req,
                    `${gameId}/edit`,
                );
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
                    database.getGameByNameReleaseYearDiffRow(
                        gameId,
                        name,
                        release_year,
                    ),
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
                return await errorMsgRender(
                    "Update Game",
                    errorMessage,
                    res,
                    req,
                    `${gameId}/edit`,
                );
            }

            const gameObj = {
                name,
                price_rm,
                release_year,
                rating_ign,
                stock_amount,
                genre_id,
                developer_id,
            };
            await database.updateGame(gameId, gameObj);
            res.redirect(`/games/${gameId}`);
        },
    ];

    const postDeleteGame = [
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

            await database.deleteGame(gameId);
            res.redirect("/");
        },
    ];

    return {
        getGameDetails,
        getNewForm,
        postNewForm,
        getUpdateForm,
        postUpdateForm,
        postDeleteGame,
    };
};

export const gameController = createGameController(db);
