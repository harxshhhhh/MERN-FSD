const router = require("express").Router();
const c = require("../controller/requestController");
const { protect, authorizeAdmin } = require("../middleware/authMiddleware");

router.use(protect);
router.post("/", (req, res, next) => req.user.role === "USER" ? next() : res.status(403).json({ success: false, message: "Access denied: USER role required" }), c.create);
router.get("/my", (req, res, next) => req.user.role === "USER" ? next() : res.status(403).json({ success: false, message: "Access denied: USER role required" }), c.mine);
router.get("/", authorizeAdmin, c.all);
router.get("/:id", c.one);
router.patch("/:id", c.update);
router.patch("/:id/cancel", c.cancel);
router.patch("/:id/status", authorizeAdmin, c.decide);

module.exports = router;
