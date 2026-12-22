const mongoose= require('mongoose');
const {Schema} = mongoose;

const orderSchema = new Schema({
     productId: {
        type: String,
        required: true
    },
    productName: {
        type: String,
        required: true
    },
    productType: {
        type: String,
        required: true
    },
    pricePerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        max: 3
    },
    coinsUsed: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['ordered', 'dispatched', 'received'],
        default: 'ordered'
    },
    orderedAt: {
        type: Date,
        default: Date.now
    },
    receivedAt: {
        type: Date,
        default: null
    }
});

const userSchema= new Schema({
    firstName: {
        type:String,
        require:true,
        minLength:3,
        maxLength:20
    },
    lastName: {
        type:String,
        minLength:3,
        maxLength:20
    },
    emailId: {
        type: String,
        require: true,
        unique:true,
        trim: true,
        lowercase:true,
        immutable:true
    },
    age: {
        type: Number,
        min: 6,
        max: 80
    },
    role:{
        type:String,
        enum: ['user','admin'],
        default: 'user'
    },
    problemSolved: {
        type:[{
            type: Schema.Types.ObjectId,
            ref: 'problem',
            unique: true
        }],
    },
    password: {
        type: String,
        required: true
    },
    coin: {
    type: Number,
    default: 0,
    min: 0
    },
    contestRewardKeys: {
    type: [String],
    default: []
},
contestParticipationStreak: {
    type: Number,
    default: 0
},
lastContestParticipationDate: {
    type: Date,
    default: null
},
    badges: {
    type: [String],
    default: []
    },
    orders: {
    type: [orderSchema],
    default: []
    },
    longestStreak: {
    type: Number,
    default: 0
},
    lastCheckInDate: {
  type: Date,
  default: null
},
currentStreak: {
  type: Number,
  default: 0
},
favourites: [
    {
        type: Schema.Types.ObjectId,
        ref: 'problem'
    }
]
},{
    timestamps: true
});

userSchema.post('findOneAndDelete', async function (userInfo) {
    if(userInfo) {
        await mongoose.model('submission').deleteMany({userId: userInfo._id});
    }
});

const User= mongoose.model("user",userSchema);

module.exports= User;