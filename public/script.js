const passSound =
new Audio("sounds/pass.mp3");

const winSound =
new Audio("sounds/win.mp3");
console.log("script loaded");

let myCards = [];
let selectedIndex = -1;
let myTurn = false;
let timer = 15;
let interval;

const socket = io();

socket.on("connect", () => {

    console.log(
        "Connected to server"
    );

});

document
.getElementById("joinBtn")
.onclick = () => {

    const name =
    document.getElementById("name").value;

    socket.emit(
        "join-room",
        name
    );

};

socket.on(
    "update-players",
    (players) => {

        const div =
        document.getElementById("players");

        div.innerHTML = "";

        players.forEach(player => {

            div.innerHTML += `
<div class="player-card">
    👤 ${player.name}
</div>
`;
        });

    }
);

socket.on(
    "game-start",
    () => {

        document
        .getElementById("status")
        .innerText =
        "🎉 Game Started!";

    }
);

socket.on(
    "receive-cards",
    (cards) => {
        passSound.play();

        myCards = cards;

        renderCards();

    }
);

function renderCards(){

    const div =
    document.getElementById("cards");

    div.innerHTML = "";

    myCards.forEach((card,index)=>{

        const selected =
        index === selectedIndex
        ? "selected-card"
        : "";

        div.innerHTML += `
<div
class="card ${selected}"
onclick="selectCard(${index})">
${
card === "Apple" ? "🍎" :
card === "Orange" ? "🍊" :
card === "Banana" ? "🍌" :
"🥭"
}
</div>
`;

    });

}

function selectCard(index){

    selectedIndex = index;

    renderCards();

}

document
.getElementById("passBtn")
.onclick = () => {

    if(!myTurn){

        alert(
            "Not your turn"
        );

        return;

    }

    if(selectedIndex === -1){

        alert(
            "Select a card first"
        );

        return;

    }

    socket.emit(
        "pass-card",
        selectedIndex
    );

    selectedIndex = -1;

};

document
.getElementById("setBtn")
.onclick = () => {

    socket.emit(
        "call-set"
    );

};

socket.on(
    "winner",
    (message) => {

        document
        .getElementById("result")
        .innerText =
        message;

    }
);

socket.on(
    "turn-changed",
    (playerId) => {

        if(
            playerId === socket.id
        ){

            myTurn = true;

            document
            .getElementById("turnInfo")
            .innerText =
            "👉 Your Turn";

        }
        else{

            myTurn = false;

            document
            .getElementById("turnInfo")
            .innerText =
            "⏳ Waiting";

        }
        clearInterval(interval);

timer = 15;

interval =
setInterval(()=>{

    document
    .getElementById("timer")
    .innerText =
    "⏳ " + timer;

    timer--;

    if(timer < 0){

        clearInterval(
            interval
        );

    }

},1000);

    }
);
socket.on(
    "score-update",
    (scores)=>{

        const board =
        document.getElementById(
            "scoreboard"
        );

        board.innerHTML = "";
        const topScore =
Math.max(
...scores.map(
p=>p.score
)
);
const crown =
player.score === topScore
?
"👑"
:
"";

        scores.forEach(player=>{

            board.innerHTML += `
            <div class="score-row">
            👤 ${player.name}
            -
            🏆 ${player.score}
            </div>
            `;

        });

    }
);
socket.on(
    "winner",
    (message) => {

        document.body.innerHTML += `
        <div class="winner-popup">

            🏆 WINNER 🏆

            <br><br>

            ${message}

            <br><br>

            <button
            onclick="location.reload()">

            Play Again

            </button>

        </div>
        `;

    }
);
socket.on(
    "winner",
    (message)=>{

        confetti({

            particleCount:200,
            spread:120

        });

        winSound.play();

        alert(message);

    }
);
