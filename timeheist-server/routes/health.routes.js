const router = require("express").Router();
router.get("/ai", (_req,res)=>{
  const has = !!process.env.GEMINI_API_KEY;
  res.json({ gemini_key_present: has });
});
module.exports = router;
