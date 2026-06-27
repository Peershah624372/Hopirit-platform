import { Router, type IRouter } from "express";
import healthRouter from "./health";
import incidentsRouter from "./incidents";
import agentsRouter from "./agents";
import resourcesRouter from "./resources";
import hazardZonesRouter from "./hazardZones";
import usersRouter from "./users";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(incidentsRouter);
router.use(agentsRouter);
router.use(resourcesRouter);
router.use(hazardZonesRouter);
router.use(usersRouter);
router.use(dashboardRouter);

export default router;
