import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { validationResult, matchedData, param } from "express-validator";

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

    return {
        getGameDetails,
    };
};

export const gameController = createGameController(db);
