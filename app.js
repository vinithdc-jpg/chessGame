const express = require('express');
const socket = require('socket.io');
const http = require('http');
const path = require('path');
const { Chess } = require('chess.js');
const { title } = require('process');
const { inherits } = require('util');
const e = require('express');

const app = express();
const server = http.createServer(app);
const io = socket(server);

const chess = new Chess();
const player = {};
const currentTurn = "w";

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.render('index');
})

io.on("connection", (uniquesscoket) => {
    console.log("connected")

    if (!player.white) {
        player.white = uniquesscoket.id;
        uniquesscoket.emit('playerRole', 'w')
    } else if (!player.black) {
        player.black = uniquesscoket.id;
        uniquesscoket.emit('playerRole', 'b')
    } else {
        uniquesscoket.emit('spectetorRole');
    }

    uniquesscoket.on('disconnect', () => {
        if (uniquesscoket.id === player.white) {
            delete player.white;
        }
        else if (uniquesscoket.id === player.black) {
            delete player.black;
        }
    })

    uniquesscoket.on('move', (move) => {
        try {
            // Only allow the correct player to move
            if (chess.turn() === "w" && uniquesscoket.id !== player.white) return;
            if (chess.turn() === "b" && uniquesscoket.id !== player.black) return;

            const result = chess.move(move);
            if (result) {
                io.emit('move', move);
                io.emit('boardState', chess.fen());
            }
            else {
                console.log("error something wrong, Your move: ", move);
                uniquesscoket.emit('invalidMove', move);
            }
        }
        catch (err) {
            console.log(err)
            uniquesscoket.emit("Invalid move: ", move)
        }
    })
})

server.listen(3000, () => {
    console.log('Server is running on port 3000');
});