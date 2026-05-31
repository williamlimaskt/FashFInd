import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import trendsRouter from "./trends";
import insightsRouter from "./insights";
import ingestionRouter from "./ingestion";
import uploadRouter from "./upload";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/trends", trendsRouter);
router.use("/insights", insightsRouter);
router.use("/ingestion", ingestionRouter);
router.use("/upload", uploadRouter);
router.use("/reports", reportsRouter);

export default router;
