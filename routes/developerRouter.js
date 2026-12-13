import { Router } from "express";
import { developerController } from "../controllers/developerController.js";

const developerRouter = Router();

developerRouter.get("/new", developerController.getNewForm);
developerRouter.post("/new", developerController.postNewForm);
developerRouter.get("/:developerId/edit", developerController.getUpdateForm);
developerRouter.post("/:developerId/edit", developerController.postUpdateForm);
developerRouter.post("/:developerId/delete", developerController.postDeleteDeveloper);
developerRouter.get("/:developerId", developerController.getDeveloper);

export default developerRouter;
