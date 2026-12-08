var MongoClient= require('mongodb').MongoClient

async function readDB(collectionName, search){
    var client= new MongoClient('mongodb://127.0.0.1:27017/')
    await client.connect()
    var db= client.db('spotify')
    var coll= db.collection(collectionName)
    var result= await coll.find(search).toArray()
    await client.close()
    return result
}

async function writeDb(obj, collectionName){
    var client= new MongoClient('mongodb://127.0.0.1:27017/')
    await client.connect()
    var db= client.db('spotify')
    var coll= db.collection(collectionName)
    var result= await coll.insertOne(obj)
    await client.close()
    return result
}

async function updateDB(collectionName, search, change){
    var client= new MongoClient('mongodb://127.0.0.1:27017/')
    await client.connect()
    var db= client.db('spotify')
    var coll= db.collection(collectionName)
    var result= await coll.updateOne(search, change)
    await client.close()
    return result
}

async function deleteDB(collectionName, search){
    var client= new MongoClient('mongodb://127.0.0.1:27017/')
    await client.connect()
    var db= client.db('spotify')
    var coll= db.collection(collectionName)
    var result= await coll.deleteOne(search)
    await client.close()
    return result
}

module.exports = {readDB, writeDb, updateDB, deleteDB}
