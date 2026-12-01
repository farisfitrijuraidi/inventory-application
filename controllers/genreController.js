import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { body, validationResult, matchedData, param } from "express-validator";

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

    return {
        getGenre,
    };
};

export const genreController = createGenreController(db);
