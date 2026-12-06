var fs = require('fs')

function readDB(dbName = 'db.json'){
    const data = fs.readFileSync(dbName, 'utf-8')
    return JSON.parse(data)
}

function writeDb(obj, dbName = 'db.json'){
    if (!obj) {return console.log('pls provide data to save')}

    try{
        fs.writeFileSync(dbName, JSON.stringify(obj))
        return console.log('Save Succcesful')
    }

    catch (err) {
        return console.log('Save Failed')
    }
}

module.exports ={readDB,writeDb}