const redisClient = require('../config/redis');
const User= require('../models/user');
const validate= require('../utils/validator');
const bcrypt= require('bcrypt');
const jwt= require('jsonwebtoken');
const Submission= require('../models/submission');
const dailyCheckIn = require('../utils/dailyCheckIn');

const register = async (req,res)=> {
    try {
        validate(req.body);
        const {firstName,emailId,password} = req.body;
        req.body.password= await bcrypt.hash(password,10);
        req.body.role='user';

        const user= await User.create(req.body);
        const token= jwt.sign({_id:user._id, emailId: emailId, role:'user'}, process.env.JWT_KEY, {expiresIn: 60*60});
        const reply= {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role
        }
        res.cookie('token',token,{maxAge: 60*60*1000 ,httpOnly: true, secure: true, sameSite: 'none', path: '/'});
        res.status(201).json({
            user: reply,
            message: "User Registered Successfully"
        });

    }
    catch(err) {
        res.status(400).send("Error: "+err);
    }
}

const login= async(req,res)=> {
    try {
        const {emailId,password}= req.body;
        if(!emailId) throw new Error('invalid credentials');
        if(!password) throw new Error('invalid credentials');

        const user= await User.findOne({emailId});
        if (!user) {
    throw new Error('invalid credentials');
}
        const match= await bcrypt.compare(password,user.password);
        if (!match) {
    throw new Error('invalid credentials');
}

const checkIn = await dailyCheckIn(user._id);
// Fetch latest user data after check-in
const updatedUser = await User.findById(user._id)
    .select("-password");
        const reply= {
            _id: updatedUser._id,
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            emailId: updatedUser.emailId,
            age: updatedUser.age,
            role: updatedUser.role,
            problemSolved: updatedUser.problemSolved,
            coin: updatedUser.coin,
            badges: updatedUser.badges,
            orders: updatedUser.orders,
            favourites: updatedUser.favourites,
            longestStreak: updatedUser.longestStreak,
            currentStreak: updatedUser.currentStreak,
            lastCheckInDate: updatedUser.lastCheckInDate,
            createdAt: updatedUser.createdAt
        }

        const token= jwt.sign({_id:user._id, emailId: emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000, httpOnly: true, secure: true, sameSite: 'none', path: '/'});
        res.status(201).json ({
            user: reply,
            checkIn,
            message:"Login Successfully"
        });
    }
    catch(err) {
        res.status(401).send("Error: "+err);
    }
}

const logout= async(req,res)=> {
    try{
        const {token} = req.cookies;
        const payload= jwt.decode(token);
        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`, payload.exp);

        res.cookie("token",null,{expires: new Date(Date.now()), httpOnly: true, secure: true, sameSite: 'none', path: '/'});
        res.send("Logged out successfully");
    }
    catch(err) {
        res.status(503).send("Error: "+err);
    }
}

const adminRegister= async(req,res)=> {
    try {
        validate(req.body);
        const {firstName,emailId,password} = req.body;
        req.body.password= await bcrypt.hash(password,10);

        const user= await User.create(req.body);
        const token= jwt.sign({_id:user._id, emailId: emailId, role:user.role}, process.env.JWT_KEY, {expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000, httpOnly: true, secure: true, sameSite: 'none', path: '/'});
        res.status(201).send('user registered Successfully');

    }
    catch(err) {
        res.status(400).send("Error: "+err);
    }
}

const deleteProfile= async(req,res)=> {
    try {
        const userId= req.result._id;

        await User.findByIdAndDelete(userId);   //delete from userSchema
        await Submission.deleteMany({userId});  //delete from submissions

        res.status(200).send("Deleted Successfully");

    }
    catch(err) {
        res.status(500).send("Internal server error");
    }
}

module.exports= {register, login,logout, adminRegister, deleteProfile};
