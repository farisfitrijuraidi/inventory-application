import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { validationResult, matchedData, param } from "express-validator";

const validateDeveloperId = [
    param("developerId").isInt({ min: 1, max: 2147483647 }).toInt(),
];

const createDeveloperController = (database) => {
    const getDeveloper = [
        validateDeveloperId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Developer Not Found!");
            }
            const { developerId } = matchedData(req);

            const [developer, developerGames] = await Promise.all([
                database.getOneDeveloperById(developerId),
                database.getGamesByDeveloperId(developerId),
            ]);
            if (!developer) {
                throw new CustomNotFoundError("Developer Not Found!");
            }
            res.render("developers/developerDetails", {
                developer,
                developerGames,
            });
        },
    ];

    return {
        getDeveloper,
    };
};

export const developerController = createDeveloperController(db);
