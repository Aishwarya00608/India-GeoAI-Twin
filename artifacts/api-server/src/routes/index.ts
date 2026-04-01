import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import weatherRouter from "./weather.js";
import riskRouter from "./risk.js";
import advisoryRouter from "./advisory.js";
import simulationRouter from "./simulation.js";
import districtsRouter from "./districts.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(weatherRouter);
router.use(riskRouter);
router.use(advisoryRouter);
router.use(simulationRouter);
router.use(districtsRouter);

export default router;
