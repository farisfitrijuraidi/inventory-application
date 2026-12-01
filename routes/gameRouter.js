import { Router } from "express";
import { gameController } from "../controllers/gameController.js";

const gameRouter = Router();

gameRouter.get("/:gameId", gameController.getGameDetails);

export default gameRouter;
