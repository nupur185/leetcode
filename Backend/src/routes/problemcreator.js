const express= require('express');
const problemRouter= express.Router();
const adminMiddleware= require("../middleware/adminMiddleware");
const {createProblem,updateProblem, deleteProblem, getProblemById, getProblemByIdForAdmin, getAllProblem,solvedAllProblembyUser, submittedProblem, toggleFavourite, getFavourites }= require('../controllers/userProblem');
const userMiddleware= require("../middleware/userMiddleware");

problemRouter.post('/create',adminMiddleware,createProblem);
problemRouter.put("/update/:id",adminMiddleware ,updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware ,deleteProblem);
problemRouter.get("/adminproblemById/:id", (req, res, next) => {
  console.log("ADMIN ROUTE HIT");
  next();
}, adminMiddleware,getProblemByIdForAdmin);

problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblem",getAllProblem);
problemRouter.get("/problemSolvedByUser",userMiddleware,solvedAllProblembyUser);
problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem);
problemRouter.post('/favourite/:problemId', userMiddleware, toggleFavourite);
problemRouter.get('/favourites', userMiddleware, getFavourites);

module.exports= problemRouter;