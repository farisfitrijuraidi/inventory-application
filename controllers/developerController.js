import { db } from "../db/queries.js";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { body, validationResult, matchedData, param } from "express-validator";

const validateDeveloper = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Developer cannot be empty!")
        .isLength({ max: 255 })
        .withMessage(
            "Maximum number of characters allowed for developer's name is 255!",
        ),
    body("country")
        .trim()
        .customSanitizer((value) => (value === "" ? null : value)),
    body("country")
        .optional({ values: "null" })
        .isLength({ max: 255 })
        .withMessage(
            "Maximum number of characters allowed for developer's country is 255!",
        ),
];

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
                formAction: `${developerId}/edit`,
            });
        },
    ];

    const getNewForm = (req, res) => {
        res.render("developers/developerForm", {
            title: "Add Developer",
            formAction: "new",
        });
    };

    const postNewForm = [
        validateDeveloper,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).render("developers/developerForm", {
                    title: "Add Developer",
                    errors: errors.array(),
                    developer: {
                        name: req.body.name,
                        country: req.body.country,
                    },
                    formAction: "new",
                });
            }
            const { name, country } = matchedData(req, {
                includeOptionals: true,
            });
            const duplicateName = await database.getDeveloperByName(name);
            if (duplicateName) {
                return res.status(400).render("developers/developerForm", {
                    title: "Add Developer",
                    errors: [{ msg: `${duplicateName.name} already exists!` }],
                    developer: {
                        name: req.body.name,
                        country: req.body.country,
                    },
                    formAction: "new",
                });
            }
            const developer = { name, country };
            await database.insertDeveloper(developer);
            res.redirect("/");
        },
    ];

    const getUpdateForm = [
        validateDeveloperId,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                throw new CustomNotFoundError("Developer Not Found!");
            }
            const { developerId } = matchedData(req);

            const developer = await database.getOneDeveloperById(developerId);

            if (!developer) {
                throw new CustomNotFoundError("Developer Not Found!");
            }
            res.render("developers/developerForm", {
                title: "Update Developer",
                developer,
                formAction: `${developerId}/edit`,
            });
        },
    ];

    const postUpdateForm = [
        validateDeveloperId,
        validateDeveloper,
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
                throw new CustomNotFoundError("Developer Not Found!");
            }
            const { developerId } = matchedData(req);
            const developer = await database.getOneDeveloperById(developerId);
            if (!developer) {
                throw new CustomNotFoundError("Developer Not Found!");
            } else if (bodyErrors.length > 0) {
                return res.status(400).render("developers/developerForm", {
                    title: "Update Developer",
                    errors: bodyErrors,
                    developer: {
                        name: req.body.name,
                        country: req.body.country,
                    },
                    formAction: `${developerId}/edit`,
                });
            }

            const { name, country } = matchedData(req, {
                includeOptionals: true,
            });
            const duplicateName = await database.getDeveloperByNameDiffRow(
                developerId,
                name,
            );
            if (duplicateName) {
                return res.status(400).render("developers/developerForm", {
                    title: "Update Developer",
                    errors: [{ msg: `${duplicateName.name} already exists!` }],
                    developer: {
                        name: req.body.name,
                        country: req.body.country,
                    },
                    formAction: `${developerId}/edit`,
                });
            }
            await database.updateDeveloper(developerId, name, country);
            res.redirect(`/developers/${developerId}`);
        },
    ];

    return {
        getDeveloper,
        getNewForm,
        postNewForm,
        getUpdateForm,
        postUpdateForm,
    };
};

export const developerController = createDeveloperController(db);
