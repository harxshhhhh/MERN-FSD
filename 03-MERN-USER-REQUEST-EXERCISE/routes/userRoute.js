const router = require("express").Router();
const c = require("../controller/userController");
const { protect, authorizeAdmin } = require("../middleware/authMiddleware");

router.use(protect, authorizeAdmin);
router.get("/", c.getUsers);
router.get("/:id/requests", c.getUserRequests);
router.get("/:id", c.getUser);
router.delete("/:id", c.removeUser);

module.exports = router;
