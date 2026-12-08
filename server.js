var express= require('express')
var crypto= require('crypto')
var ObjectId= require('mongodb').ObjectId
var database= require('./dbFunctions')
var app= express()
var loggedInUsers= []

function checkLogin(token){
    for(var i=0;i<loggedInUsers.length;i++){
        if(loggedInUsers[i].token== token){
            return loggedInUsers[i]
        }
    }
    return null
}

function login(user, res){
    var token= Math.round(Math.random()*1000000000)
    loggedInUsers.push({token:token, username:user.username, userId:String(user._id)})
    res.json({username:user.username, token:token})
}

app.get('/', (req,res)=>{
    if(checkLogin(req.query.token)){
        res.sendFile(__dirname+'/index.html')
    }
    else{
        res.sendFile(__dirname+'/login.html')
    }
})
app.get('/login', (req,res) =>res.sendFile(__dirname+'/login.html'))
app.get('/style.css', (req,res) =>res.sendFile(__dirname+'/style.css'))
app.get('/login.css', (req,res) =>res.sendFile(__dirname+'/login.css'))

app.post('/register', express.json(), async (req,res) =>{
    var username= req.body.username
    if(!username || !req.body.password){
        return res.status(400).json({message:'Enter a username and password'})
    }
    var users= await database.readDB('users', {username:username})
    if(users.length>0){
        return res.status(400).json({message:'Username already exists'})
    }
    var hash= crypto.createHash('sha256')
    var password= hash.update(req.body.password).digest('hex')
    var user= {username:username, password:password}
    var result= await database.writeDb(user, 'users')
    user._id= result.insertedId
    login(user,res)
})

app.post('/login', express.json(), async (req,res) =>{
    var hash= crypto.createHash('sha256')
    var password= hash.update(req.body.password).digest('hex')
    var users= await database.readDB('users', {username:req.body.username, password:password})
    if(users.length>0){
        login(users[0],res)
    }
    else{
        res.status(401).json({message:'Incorrect username or password'})
    }
})

app.post('/logout', (req,res) =>{
    for(var i=0;i<loggedInUsers.length;i++){
        if(loggedInUsers[i].token == req.query.token){
            loggedInUsers.splice(i,1)
            break
        }
    }
    res.json({ok:true})
})

app.get('/me', (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user) {
        return res.status(401).json({message:'Please log in'})
    }
    res.json({username:user.username})
})

app.get('/songs', async (req,res) =>{
    res.json(await database.readDB('songs', {}))
})

app.get('/playlists', async (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user){
        return res.status(401).json({message:'Please log in'})
    }
    res.json(await database.readDB('playlists', {userId:user.userId}))
})

app.post('/playlists', express.json(), async (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user) {
        return res.status(401).json({message:'Please log in'})
    }
    if(!req.body.name){
        return res.status(400).json({message:'Enter a playlist name'})
    }
    await database.writeDb({name:req.body.name, userId:user.userId, songIds:[]}, 'playlists')
    res.json({message:'Playlist created'})
})

app.post('/playlists/:id/songs', express.json(), async (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user){
        return res.status(401).json({message:'Please log in'})
    }
    var search= {_id:new ObjectId(req.params.id), userId:user.userId}
    var playlists= await database.readDB('playlists', search)
    if(playlists.length==0){
        return res.status(404).json({message:'Playlist not found'})
    }
    var songIds= playlists[0].songIds
    if(!songIds.includes(req.body.songId)){
        songIds.push(req.body.songId)
    }
    await database.updateDB('playlists', search, {$set:{songIds:songIds}})
    res.json({ok:true})
})

app.post('/playlists/:id/songs/:songId/remove', async (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user) {
        return res.status(401).json({message:'Please log in'})
    }
    var search= {_id:new ObjectId(req.params.id), userId:user.userId}
    var playlists= await database.readDB('playlists', search)
    if(playlists.length==0) {
        return res.status(404).json({message:'Playlist not found'})
    }
    var songIds= playlists[0].songIds
    for(var i=0;i<songIds.length;i++){
        if(songIds[i]==req.params.songId){
            songIds.splice(i,1)
            break
        }
    }
    await database.updateDB('playlists', search, {$set:{songIds:songIds}})
    res.json({ok:true})
})

app.post('/playlists/:id/delete', async (req,res) =>{
    var user= checkLogin(req.query.token)
    if(!user) {
        return res.status(401).json({message:'Please log in'})
    }
    await database.deleteDB('playlists', {_id:new ObjectId(req.params.id), userId:user.userId})
    res.json({ok:true})
})

async function start(){
    var songs= require('./songs.json')
    for(var i=0;i<songs.length;i++){
        var existing = await database.readDB('songs', {title:songs[i].title, artist:songs[i].artist})
        if(existing.length==0) await database.writeDb(songs[i], 'songs')
    }
    app.listen(8080, () =>console.log('Server starting...'))
}
start()
