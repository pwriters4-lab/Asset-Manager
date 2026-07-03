import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import adminRouter from "./admin";
import videosRouter from "./videos";
import teacherRouter from "./teacher";
import paymentsRouter from "./payments";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(adminRouter);
router.use(videosRouter);
router.use(teacherRouter);
router.use(paymentsRouter);

export default router;
