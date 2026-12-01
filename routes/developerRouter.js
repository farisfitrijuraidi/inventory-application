import { Router } from "express";
import { developerController } from "../controllers/developerController.js";

const developerRouter = Router();

developerRouter.get("/:developerId", developerController.getDeveloper);

export default developerRouter;
