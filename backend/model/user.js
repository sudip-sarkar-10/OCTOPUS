import mongoose from "mongoose";

const userSchema = new mongoose.Schema({ 
    username:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        required:true,
        minlength:6,
    },
    firstname:{
        type:String,
        required:true,
    },
    lastname:{
        type:String,
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    bio:{
        type:String,
    },
    avatar:{
        type:String,
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    
},{
    timestamps:true,
})

const User = mongoose.model("User", userSchema);
export default User