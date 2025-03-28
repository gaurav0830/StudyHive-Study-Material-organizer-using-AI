require("dotenv").config();
const express = require("express");
const app=express();
const cors=require("cors");
require("./db/conn")
const PORT=6005;
const session=require("express-session");
const passport=require("passport");
const OAuth2Strategy=require("passport-google-oauth2").Strategy;
const userdb = require("./Model/userSchema"); 

const clientid = "648524662657-0r1jjaa3n8jju7fpmsfs9v1v08b8u30e.apps.googleusercontent.com"
const clientsecret ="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" 

app.use(cors({
    origin: ["http://localhost:5174"],
    method:"GET,POST,PUT,DELETE",
    credentials: true
}));
app.use(express.json());

// setup session
app.use(session({
    secret:"Gau@6544130830",
    resave:false,
    saveUninitialized:true
}))

// setup passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(
    new OAuth2Strategy({
        clientID:clientid,
        clientSecret:clientsecret,
        callbackURL:"/auth/google/callback",
        scope:["profile","email"]
    },
    async(accessToken,refreshToken,profile,done)=>{
        try {
            let user = await userdb.findOne({googleId:profile.id});

            if(!user){
                user = new userdb({
                    googleId:profile.id,
                    displayName:profile.displayName,
                    email:profile.emails[0].value,
                    image:profile.photos[0].value
                });
                await user.save();
            }
            return done(null,user)
        } catch (error) {
            return done(error,null)
        }
    }
    )
)

passport.serializeUser((user,done)=>{
    done(null,user);
})

passport.deserializeUser((user,done)=>{
    done(null,user);
});

// initial google auth login
app.get("/auth/google",passport.authenticate("google",{scope:["profile","email"]}));

app.get("/auth/google/callback",passport.authenticate("google",{
    successRedirect:"http://localhost:5174",
    failureRedirect:"http://localhost:5174/login"
}))

app.get("/login/success",async(req,res)=>{
    console.log("reqqqqqqqqq",req.user,req.session.user);
    
    if(req.user || req.session.user){
        res.status(200).json({
            message:"user Logged In",
            user:req.user || req.session.user
        })
    }else{
        res.status(401).json({message:"Not Authorized"})
    }
})

app.post("/login",async(req,res)=>{
    const {email}=req.body;

    try{
        let user=await userdb.findOne({email});

        if(!user) {
            return res.status(400).json({message:"Invalid email. Please try again."});
        }

        req.session.user=user;
        res.status(200).json({message: "Login Successful",user});
    }catch(error) {
        res.status(500).json({message: "Internal Sever Error"});
    }
})

app.get("/logout",(req,res,next)=>{
    req.logout(function(err){
        if(err){return next(err)}
        res.redirect("http://localhost:5174");
    })
})
app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`)
})