import { pool } from "./pool.js";

const createQueries = (dbPool) => {
    const getAllGenres = async () => {
        const { rows } = await dbPool.query(
            "SELECT * FROM genre ORDER BY label ASC",
        );
        return rows;
    };

    const getOneGenreById = async (genreId) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM genre WHERE id = $1",
            [genreId],
        );
        return rows[0];
    };

    const getOneDeveloperById = async (developerId) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM developer WHERE id = $1",
            [developerId],
        );
        return rows[0];
    };

    const getAllDevelopers = async () => {
        const { rows } = await dbPool.query(
            "SELECT * FROM developer ORDER BY name ASC",
        );
        return rows;
    };

    const getGamesByGenreId = async (genreId) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM game WHERE genre_id = $1 ORDER BY name ASC",
            [genreId],
        );
        return rows;
    };

    const getGamesByDeveloperId = async (developerId) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM game WHERE developer_id = $1 ORDER BY name ASC",
            [developerId],
        );
        return rows;
    };

    const getGameDetailsById = async (id) => {
        const { rows } = await dbPool.query(
            "SELECT game.id, game.name AS game_name, game.price_rm, game.release_year, game.rating_ign, game.stock_amount, genre.label, game.genre_id, developer.name AS developer_name, game.developer_id FROM game JOIN genre ON game.genre_id = genre.id JOIN developer ON game.developer_id = developer.id WHERE game.id = $1 ",
            [id],
        );
        return rows[0];
    };

    const getGenreByLabel = async (label) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM genre WHERE LOWER(label) = LOWER($1)",
            [label],
        );
        return rows[0];
    };

    const insertGenre = async (label) => {
        await dbPool.query("INSERT INTO genre (label) VALUES ($1)", [label]);
    };

    const getDeveloperByName = async (name) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM developer WHERE LOWER(name) = LOWER($1)",
            [name],
        );
        return rows[0];
    };

    const insertDeveloper = async (developer) => {
        const { name, country } = developer;
        await dbPool.query(
            "INSERT INTO developer (name, country) VALUES ($1, $2)",
            [name, country],
        );
    };

    const getGameByNameAndReleaseYear = async (gameName, releaseYear) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM game WHERE LOWER(name) = LOWER($1) AND release_year = $2",
            [gameName, releaseYear],
        );
        return rows[0];
    };

    const insertGame = async (game) => {
        const {
            name,
            price_rm,
            release_year,
            rating_ign,
            stock_amount,
            genre_id,
            developer_id,
        } = game;
        const { rows } = await dbPool.query(
            "INSERT INTO game (name, price_rm, release_year, rating_ign, stock_amount, genre_id, developer_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
            [
                name,
                price_rm,
                release_year,
                rating_ign,
                stock_amount,
                genre_id,
                developer_id,
            ],
        );
        return rows[0];
    };

    const updateGenre = async (id, label) => {
        await dbPool.query("UPDATE genre SET label = $1 WHERE id = $2", [
            label,
            id,
        ]);
    };

    const getGenreByLabelDiffRow = async (label, id) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM genre WHERE LOWER(label) = LOWER($1) AND id != $2",
            [label, id],
        );
        return rows[0];
    };

    const updateDeveloper = async (id, name, country) => {
        await dbPool.query(
            "UPDATE developer SET name = $2, country = $3 WHERE id = $1",
            [id, name, country],
        );
    };

    const getDeveloperByNameDiffRow = async (id, name) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM developer WHERE LOWER(name) = LOWER($2) AND id != $1",
            [id, name],
        );
        return rows[0];
    };

    const updateGame = async (id, game) => {
        const {
            name,
            price_rm,
            release_year,
            rating_ign,
            stock_amount,
            genre_id,
            developer_id,
        } = game;
        await dbPool.query(
            "UPDATE game SET name = $2, price_rm = $3, release_year = $4, rating_ign = $5, stock_amount = $6, genre_id = $7, developer_id = $8 WHERE id = $1",
            [
                id,
                name,
                price_rm,
                release_year,
                rating_ign,
                stock_amount,
                genre_id,
                developer_id,
            ],
        );
    };

    const getGameByNameReleaseYearDiffRow = async (id, name, release_year) => {
        const { rows } = await dbPool.query(
            "SELECT * FROM game WHERE LOWER(name) = LOWER($2) AND release_year = $3 AND id != $1",
            [id, name, release_year],
        );
        return rows[0];
    };

    const deleteGame = async (id) => {
        await dbPool.query("DELETE FROM game WHERE id = $1", [id]);
    };

    const deleteGenre = async (id) => {
        await dbPool.query("DELETE FROM genre WHERE id = $1", [id]);
    };

    const deleteDeveloper = async (id) => {
        await dbPool.query("DELETE FROM developer WHERE id = $1", [id]);
    };

    return {
        getAllGenres,
        getOneGenreById,
        getOneDeveloperById,
        getAllDevelopers,
        getGamesByGenreId,
        getGamesByDeveloperId,
        getGameDetailsById,
        getGenreByLabel,
        insertGenre,
        getDeveloperByName,
        insertDeveloper,
        getGameByNameAndReleaseYear,
        insertGame,
        updateGenre,
        getGenreByLabelDiffRow,
        updateDeveloper,
        getDeveloperByNameDiffRow,
        updateGame,
        getGameByNameReleaseYearDiffRow,
        deleteGame,
        deleteGenre,
        deleteDeveloper,
    };
};

export const db = createQueries(pool);
