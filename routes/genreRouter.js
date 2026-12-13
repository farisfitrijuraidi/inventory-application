import { Router } from "express";
import { genreController } from "../controllers/genreController.js";

const genreRouter = Router();

genreRouter.get("/new", genreController.getNewForm);
genreRouter.post("/new", genreController.postNewForm);
genreRouter.get("/:genreId/edit", genreController.getUpdateForm);
genreRouter.post("/:genreId/edit", genreController.postUpdateForm);
genreRouter.post("/:genreId/delete", genreController.postDeleteGenre);
genreRouter.get("/:genreId", genreController.getGenre);

export default genreRouter;
