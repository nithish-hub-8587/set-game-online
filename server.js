const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = [];
let playerHands = {};
let deck = [];
let currentTurn = 0;
let scores = {};

function createDeck() {

    deck = [

        "Apple","Apple","Apple","Apple",

        "Mango","Mango","Mango","Mango",

        "Banana","Banana","Banana","Banana",

        "Orange","Orange","Orange","Orange"

    ];

}

function shuffle(array) {

    for(let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [array[i], array[j]] =
        [array[j], array[i]];
    }

}

io.on("connection", (socket) => {

    console.log("Player Connected");

    socket.on("join-room", (name) => {

        players.push({
            id: socket.id,
            name: name
        });
        scores[socket.id] = {
    name: name,
    score: 0
};

        io.emit(
            "update-players",
            players
        );

        if(players.length === 4) {

            currentTurn = 0;

            createDeck();
            shuffle(deck);

            players.forEach(player => {

                const hand =
                deck.splice(0, 4);

                playerHands[player.id] =
                [...hand];

                io.to(player.id)
                .emit(
                    "receive-cards",
                    hand
                );

            });

            io.emit(
                "game-start"
            );

            io.emit(
                "turn-changed",
                players[0].id
            );

        }

    });

    socket.on(
        "pass-card",
        (cardIndex) => {

            if(players.length === 0){
                return;
            }

            if(
                currentTurn < 0 ||
                currentTurn >= players.length
            ){
                currentTurn = 0;
            }

            const currentPlayer =
            players[currentTurn];

            if(!currentPlayer){
                return;
            }

            if(
                socket.id !==
                currentPlayer.id
            ){
                return;
            }

            const nextPlayer =
            players[
                (currentTurn + 1)
                % players.length
            ];

            const card =
            playerHands[
                currentPlayer.id
            ].splice(
                cardIndex,
                1
            )[0];

            playerHands[
                nextPlayer.id
            ].push(card);

            io.to(
                currentPlayer.id
            ).emit(
                "receive-cards",
                playerHands[
                    currentPlayer.id
                ]
            );

            io.to(
                nextPlayer.id
            ).emit(
                "receive-cards",
                playerHands[
                    nextPlayer.id
                ]
            );

            console.log(
                currentPlayer.name,
                "gave",
                card,
                "to",
                nextPlayer.name
            );

            currentTurn =
            (currentTurn + 1)
            % players.length;

            io.emit(
                "turn-changed",
                players[currentTurn].id
            );

        }
    );

    socket.on(
        "call-set",
        () => {

            const hand =
            playerHands[socket.id];

            if(
                !hand ||
                hand.length !== 4
            ){
                io.to(socket.id)
                .emit(
                    "winner",
                    "❌ You need exactly 4 cards"
                );
                return;
            }

            const first =
            hand[0];

            const allSame =
            hand.every(
                card => card === first
            );

            if(allSame){

    scores[socket.id].score++;

    io.emit(
        "score-update",
        Object.values(scores)
    );

    io.emit(
        "winner",
        scores[socket.id].name +
        " wins!"
    );

}
            else{

                io.to(socket.id)
                .emit(
                    "winner",
                    "❌ Not a SET"
                );

            }

        }
    );

    socket.on("disconnect", () => {

        delete playerHands[socket.id];

        players =
        players.filter(
            p => p.id !== socket.id
        );

        if(
            currentTurn >= players.length
        ){
            currentTurn = 0;
        }

        io.emit(
            "update-players",
            players
        );

    });

});

server.listen(3000, "0.0.0.0", () => {

    console.log(
        "Server Running"
    );

});