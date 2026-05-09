var express = require("express")
var cors = require('cors')
//bcrypt
var bcrypt = require('bcrypt')
//token
var jwt = require("jsonwebtoken")
//multer
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
var multer = require('multer')
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, 'uploads/');
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + '-' + file.originalname);
//   },
// });
cloudinary.config({
  cloud_name: 'dojcagfpz',
  api_key: 416437573986897,
  api_secret: 'QkISE4I5vMLzmlDdC6NIHy9ND44',
})
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'uploads', // Optional: name of the folder in Cloudinary
    allowed_formats: ['jpg', 'png', 'jpeg'], // Optional: restrict file types
  },
});

const upload = multer({ storage: storage });
module.exports = upload;
//conection start
var {MongoClient,ObjectId} = require('mongodb')
var Mserver = new MongoClient(process.env.MONGO_URI)
Mserver.connect()
//conection end
var server = express()
server.use(express.json())
server.use(cors())
// middleware function
var secretkey = process.env.SECRET_KEY
function auth(req,res,next){
var token = req.headers.authorization
    if(token){
        jwt.verify(token,secretkey)
        next()
         }else{
res.json({'error':'No token found'})
    }
}
//Public Api
server.post('/adduser',auth,async(req,res)=>{
    var data = req.body
var query = await Mserver.db('Nodedb').collection('Users').insertOne(data)
if(query){
    res.json({'success':'Data has been submited'})
}
else{
        res.json({'error':'Failed to submit data'})
}
})
//Login Api
server.post('/login', async (req,res)=>{
  var data = req.body
  var npassword = data.password
  var user = await Mserver.db('Nodedb').collection('Users').findOne({"email":data.email})
  if(user){
    var ismatched = await bcrypt.compare(npassword,user.password)
   if(ismatched){
    var token = jwt.sign({useremail:data.email},secretkey)
   res.json({"success":"login successful","usertoken":token})
   }
   else{
    res.json({"success":"paword does not match"})
   }
  }
  else{
    res.json({"error":"login failed"})
  }
})
//Public secured get Api
server.get('/getuser',auth,async(req,res)=>{
        var query =await  Mserver.db('Nodedb').collection('Users').find().toArray()
if(query){
    res.json({query})
}
else{ 
}
})
//delete
server.delete('/deleteuser', async (req, res) => {
  var userid = req.query.id;
  if(!userid){
            res.json({'error':'plz fill the id first'})
  }
  else{
    var query = await Mserver.db('Nodedb').collection('Users').deleteOne({"_id": new ObjectId(userid)})
    if(query){
    res.json({'success':'Data has been deleted'})
    }else{
       res.json({'error':'Failed to delete data'})
    }
  }
});
//update
server.put('/updateuser',async (req,res)=>{
 var userid = req.query.id;
  if(!userid){
            res.json({'error':'plz fill the id first'})
  }
  else{
    var query = await Mserver.db('Nodedb').collection('Users').find({"_id": new ObjectId(userid)})
    if(query){
    res.json({'success':'Data has been deleted'})
    }else{
       res.json({'error':'Failed to delete data'})
    }
  }
});
//Private Api
var apikey= 123456789
server.get('/privateapi',async(req,res)=>{
    var uinput = req.query.pass
    if(uinput == apikey){
        res.json({Success:"Matched Successfuly"})
    }
    else{
         res.json({Error:"Key Not Matched"})
    }
})
//file upload api
server.post('/uploadfile',upload.single('file'),async(req,res)=>{
  var myfile = req.file
  if(myfile!= null){
var query = Mserver.db('Nodedb').collection('gallery').insertOne({"imgpath":myfile.filename})
if(query){
res.json({"success":"File uploaded successfuly","filename":query.imagename})
}
else{
  res.json({"error":"Failed to upload file"})
}
  }
})
// register
server.post('/register',async(req,res)=>{
  var data = req.body
  if (data.password==data.confirmpassword){
   var hashed =  bcrypt.hash(data.password,10)
  var query = await Mserver.db('Nodedb').collection('Users').insertOne({
    "name":data.name,
    "email":data.email,
    "password":(await hashed).toString()
   })
   if(query){
      res.json({'success':'User has been registered',"password":data.password,"hashed":(await hashed).toString()})
   }
   else{
    res.json({'error':'faied to register'})
   }
  }
  else{
    res.json({"Error":"Please type the same Password"})
  }
})

server.listen(7000,()=>{
    console.log('server runing')
})