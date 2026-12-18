import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

/** GET /api/v1/me — current authenticated user + role */
router.get("/me", requireAuth, (req, res) => {
  const user = req.authUser!;
  res.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      emailVerified: user.emailVerified,
      role: user.role ?? "client",
      createdAt: user.createdAt,
    },
  });
});

export const usersRoutes = router;
