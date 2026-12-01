import { Router } from "express";
import { genreController } from "../controllers/genreController.js";

const genreRouter = Router();

genreRouter.get("/:genreId", genreController.getGenre);

export default genreRouter;
