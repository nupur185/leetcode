const express= require('express');
const adminMiddleware= require('../middleware/adminMiddleware');

const authRouter= express.Router();
const {register,login,logout, adminRegister, deleteProfile}= require('../controllers/userAuthent');
const userMiddleware = require('../middleware/userMiddleware');
const { getUserProgress } = require('../controllers/userProgress');

authRouter.post('/register',register);
authRouter.post('/login', login);
authRouter.post('/logout',userMiddleware,logout);
// authRouter.get('getProfile',getProfile);
authRouter.post('/admin/register',adminMiddleware,adminRegister);
authRouter.delete('/deleteProfile', userMiddleware, deleteProfile);
authRouter.get('/check',userMiddleware, (req,res) => {
    const user = req.result;
    const reply= {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        emailId: user.emailId,
        age: user.age,
        role: user.role,
        problemSolved: user.problemSolved,
        coin: user.coin,
        badges: user.badges,
        orders: user.orders,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        lastCheckInDate: user.lastCheckInDate,
        favourites: user.favourites,
        createdAt: user.createdAt
    }
    res.status(200).json({
        user: reply,
        message: "Valid User"
    })
});
authRouter.get('/progress', userMiddleware, getUserProgress);

module.exports= authRouter;