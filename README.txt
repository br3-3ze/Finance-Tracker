Spotify course final project
*These commands are for linux

INSTRUCTIONS:

Make sure Node.js, npm, and MongoDB are installed.

Start MongoDB:
    "sudo systemctl start mongod"
    "sudo systemctl status mongod"

Run npm install:
    "npm install"
    *Note: to run this command make sure you are in the same directory as all your code files, if no
    the dependencies will not be installed and the code will not run.
    *Note: running this command installs all the required dependencies easily with no issues

Run Node server.js:
    "node server.js"

Once the server is started open http://localhost:8080 in your browser.


Key notes of the web application:

    Database: spotify. Collections: users, songs, playlists.
        users: contains all the usernames and passwords
        songs: a database that contains all sorts of music that us developers manually put in 
        for this spotify replica
        playlists: users can create their own playlists and add music thats available in the spotify
        replica. Every user account can make their own playlists and can only be seen through using 
        that user account. 

    Songs are inserted from songs.json

    Register a new username, if you never made an acount with our spotify replica

    Login uses SHA-256 and a random token stored in localStorage.

    Disclaimer: Play/Stop are visual placeholders and don't actually play music chosen.
