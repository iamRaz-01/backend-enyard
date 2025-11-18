import { Router } from "express";

import authRouter from "@/modules/users/auth.user.routes";
import usersRouter from "./users";

const router: Router = Router();

router.use("/auth", authRouter);
router.use("/users", usersRouter);

export default router;
