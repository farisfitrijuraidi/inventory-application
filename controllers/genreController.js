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
            res.render("genres/genreDetails", {
                genre,
                genreGames,
                formAction: `${genreId}/edit`,
                deleteAction: `${genreId}/delete`
            });
        },
    ];

    const getNewForm = (req, res) => {
        res.render("genres/genreForm", {
            title: "Add Genre",
            formAction: "new",
        });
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
                    formAction: "new",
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
                    formAction: "new",
                });
            }
            await database.insertGenre(label);
            res.redirect("/");
        },
    ];

    const getUpdateForm = [
        validateGenreId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Genre Not Found!");
            }
            const { genreId } = matchedData(req);

            const genre = await database.getOneGenreById(genreId);

            if (!genre) {
                throw new CustomNotFoundError("Genre Not Found!");
            }
            res.render("genres/genreForm", {
                title: "Update Genre",
                genre,
                formAction: `${genreId}/edit`,
            });
        },
    ];

    const postUpdateForm = [
        validateGenreId,
        validateGenre,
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
                throw new CustomNotFoundError("Genre Not Found!");
            }
            const { genreId } = matchedData(req);
            const genre = await database.getOneGenreById(genreId);
            if (!genre) {
                throw new CustomNotFoundError("Genre Not Found!");
            } else if (bodyErrors.length > 0) {
                return res.status(400).render("genres/genreForm", {
                    title: "Update Genre",
                    errors: bodyErrors,
                    genre: { label: req.body.label },
                    formAction: `${genreId}/edit`,
                });
            }

            const { label } = matchedData(req);
            const duplicateLabel = await database.getGenreByLabelDiffRow(
                label,
                genreId,
            );
            if (duplicateLabel) {
                return res.status(400).render("genres/genreForm", {
                    title: "Update Genre",
                    errors: [
                        { msg: `${duplicateLabel.label} already exists!` },
                    ],
                    genre: { label: req.body.label },
                    formAction: `${genreId}/edit`,
                });
            }
            await database.updateGenre(genreId, label);
            res.redirect(`/genres/${genreId}`);
        },
    ];

    const postDeleteGenre = [
        validateGenreId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Genre Not Found!");
            }
            const { genreId } = matchedData(req);

            const genre = await database.getOneGenreById(genreId);

            if (!genre) {
                throw new CustomNotFoundError("Genre Not Found!");
            }

            const games = await database.getGamesByGenreId(genreId);

            if (games.length > 0) {
                return res.status(400).render("genres/genreDetails", {
                    genre,
                    genreGames : games,
                    errors: [
                        { msg: `Cannot delete ${genre.label} genre because it still has ${games.length} game(s) linked to it. Reassign to another genre or delete these game(s) first.` },
                    ],
                    formAction: `${genreId}/edit`,
                    deleteAction: `${genreId}/delete`
                });
            }

            await database.deleteGenre(genreId);
            res.redirect("/");
        },
    ];

    return {
        getGenre,
        getNewForm,
        postNewForm,
        getUpdateForm,
        postUpdateForm,
        postDeleteGenre
    };
};

export const genreController = createGenreController(db);
