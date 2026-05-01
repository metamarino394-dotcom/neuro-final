import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tradingRouter from "./trading";
import storageRouter from "./storage";
import monitorsRouter from "./monitors";
import registrationRouter from "./registration";
import kycRouter from "./kyc";
import adminRouter from "./admin";
import chatbotRouter from "./chatbot";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tradingRouter);
router.use(monitorsRouter);
router.use(registrationRouter);
router.use(kycRouter);
router.use(adminRouter);
router.use(chatbotRouter);
router.use(storageRouter);

export default router;
