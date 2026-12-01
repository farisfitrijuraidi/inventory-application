import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";

const createIndexController = (database) => {
    const getIndex = async (req, res) => {
        const [allGenres, allDevelopers] = await Promise.all([
            database.getAllGenres(),
            database.getAllDevelopers(),
        ]);
        res.render("index", {
            title: "Game Inventory",
            allGenres,
            allDevelopers,
        });
    };

    return {
        getIndex,
    };
};

export const indexController = createIndexController(db);
