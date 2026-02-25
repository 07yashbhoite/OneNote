import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import http from "http";
import { Server } from "socket.io";
import crypto from "crypto";

mongoose.connect("mongodb://127.0.0.1:27017/notion_tailwind");

const User = mongoose.model("User", new mongoose.Schema({
 email:{type:String,unique:true},
 password:String
}));

const Note = mongoose.model("Note", new mongoose.Schema({

 title:String,

 content:String,

 owner:String,

 sharedWith:[String],

 shareId:{
  type:String,
  default:()=>crypto.randomBytes(16).toString("hex")
 }

}));


const app=express();

app.use(cors());

app.use(express.json());


function auth(req,res,next){

 try{

  const decoded=jwt.verify(
   req.headers.authorization,
   "secret"
  );

  req.userId=decoded.id;

  next();

 }

 catch{

  res.status(401).json({
   message:"Unauthorized"
  });

 }

}



/* REGISTER */

app.post("/register",async(req,res)=>{

 const exists=await User.findOne({
  email:req.body.email
 });

 if(exists)
 return res.status(400).json({
  message:"Email exists"
 });

 const hash=await bcrypt.hash(
  req.body.password,
  10
 );

 await User.create({

  email:req.body.email,

  password:hash

 });

 res.json({
  message:"Registered"
 });

});



/* LOGIN */

app.post("/login",async(req,res)=>{

 const user=await User.findOne({
  email:req.body.email
 });

 if(!user)
 return res.status(400).send("No user");

 const ok=await bcrypt.compare(
  req.body.password,
  user.password
 );

 if(!ok)
 return res.status(400).send("Wrong password");

 const token=jwt.sign({
  id:user._id
 },"secret");

 res.json(token);

});



/* GET NOTES */

app.get("/notes",auth,async(req,res)=>{

 const notes=await Note.find({

  $or:[
   {owner:req.userId},
   {sharedWith:req.userId}
  ]

 });

 res.json(notes);

});



/* CREATE */

app.post("/notes",auth,async(req,res)=>{

 const note=await Note.create({

  title:"Untitled",

  content:"",

  owner:req.userId,

  sharedWith:[]

 });

 res.json(note);

});



/* UPDATE — CRITICAL */

app.put("/notes/:id",auth,async(req,res)=>{

 const note=await Note.findByIdAndUpdate(

  req.params.id,

  {
   title:req.body.title,
   content:req.body.content
  },

  {new:true}

 );

 res.json(note);

});



/* DELETE */

app.delete("/notes/:id",auth,async(req,res)=>{

 await Note.deleteOne({

  _id:req.params.id,

  owner:req.userId

 });

 res.json({
  message:"Deleted"
 });

});



/* SOCKET */

const server=http.createServer(app);

const io=new Server(server,{
 cors:{origin:"*"}
});


io.on("connection",socket=>{

 socket.on("join-note",noteId=>{

  socket.join(noteId);

 });


 socket.on("edit-note",async data=>{

  await Note.findByIdAndUpdate(

   data.noteId,

   {
    title:data.title,
    content:data.content
   }

  );


  socket.to(data.noteId)
  .emit("receive-note",data);

 });

});


server.listen(5000,
 ()=>console.log("Server running"));
 io.on("connection", (socket) => {

  socket.on("join-note", (noteId) => {

    socket.join(noteId);

  });


  socket.on("edit-note", async (data) => {

    try {

      await Note.findByIdAndUpdate(

        data.noteId,

        {
          title: data.title,
          content: data.content
        }

      );

      socket.to(data.noteId).emit("receive-note", data);

    }

    catch (err) {

      console.log(err);

    }

  });

});