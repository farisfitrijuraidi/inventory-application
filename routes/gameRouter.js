import { Router } from "express";
import { gameController } from "../controllers/gameController.js";

const gameRouter = Router();

gameRouter.get("/new", gameController.getNewForm);
gameRouter.post("/new", gameController.postNewForm);
gameRouter.get("/:gameId/edit", gameController.getUpdateForm);
gameRouter.post("/:gameId/edit", gameController.postUpdateForm);
gameRouter.post("/:gameId/delete", gameController.postDeleteGame);
gameRouter.get("/:gameId", gameController.getGameDetails);

export default gameRouter;
