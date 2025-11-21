const gameBoard = (function () {
    let board = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
    ];

    const getCell = (row, col) => board[row][col];

    const setCell = (row, col, value) => {
        board[row][col] = value;
    };

    const getBoard = () => {
        // Return a deep copy so the original can't be modified
        return board.map((row) => [...row]);
    };

    const reset = () => {
        board = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
        ];
    };

    const winnerChecker = () => {
        // Logic to check for a winner
        for (let i = 0; i < 3; i++) {
            // Check rows and columns
            if (
                board[i][0] !== 0 &&
                board[i][0] === board[i][1] &&
                board[i][1] === board[i][2]
            ) {
                return board[i][0];
            }
            if (
                board[0][i] !== 0 &&
                board[0][i] === board[1][i] &&
                board[1][i] === board[2][i]
            ) {
                return board[0][i];
            }
        }
        // Check diagonals
        if (
            board[0][0] !== 0 &&
            board[0][0] === board[1][1] &&
            board[1][1] === board[2][2]
        ) {
            return board[0][0];
        }
        if (
            board[0][2] !== 0 &&
            board[0][2] === board[1][1] &&
            board[1][1] === board[2][0]
        ) {
            return board[0][2];
        }
        return 0;
    };

    const TieChecker = () => {
        for (let row of board) {
            for (let cell of row) {
                if (cell === 0) {
                    return false;
                }
            }
        }
        return true;
    };

    return { getCell, setCell, getBoard, reset, winnerChecker, TieChecker };
})();

const game = (function () {
    let players_detail = { X: "Player 1", O: "Player 2" };
    let Player_name = { X: "Player 1", O: "Player 2" };
    let current_turn = "X";
    let game_over = false;

    const set_names = (playerName, whoseName) => {
        Player_name[whoseName] = playerName;
    };
    const move_turn = (row, col) => {
        if (game_over) return false;
        if (gameBoard.getCell(row, col) !== 0) return false;
        gameBoard.setCell(row, col, current_turn);
        current_turn = current_turn === "X" ? "O" : "X";
        return true;
    };

    const get_current_player = () => {
        return { symbol: current_turn, name: Player_name[current_turn] };
    };

    const check_winner = () => {
        const winner = gameBoard.winnerChecker();
        if (winner !== 0) {
            game_over = true;
            return { symbol: winner, name: Player_name[winner] };
        } else {
            return null;
        }
    };
    const check_tie = () => {
        return gameBoard.TieChecker();
    };

    const reset_game = () => {
        gameBoard.reset();
        current_turn = "X";
        game_over = false;
        players_detail = { X: "Player 1", O: "Player 2" };
        Player_name = { X: "Player 1", O: "Player 2" };
    };
    return {
        move_turn,
        get_current_player,
        check_winner,
        check_tie,
        set_names,
        reset_game,
    };
})();

(function () {
    const cells = document.querySelectorAll(".cell");
    const fistPlayerName = document.querySelector(".firstPlayer h1");
    const secondPlayerName = document.querySelector(".secondPlayer h1");
    const dialog = document.querySelector("dialog");
    const form = dialog.querySelector("form");
    const resetButton = document.querySelector(".reset");

    let currentPlayerButton = null; // Track which button was clicked

    const changePlayerNames = document.querySelectorAll(
        ".playerDeatail button"
    );
    changePlayerNames.forEach((button) => {
        button.addEventListener("click", () => {
            currentPlayerButton = button; // Store the button reference
            dialog.showModal();
        });
    });

    // Add form submit listener ONCE, outside the button click handler
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const playerName = formData.get("name");

        if (currentPlayerButton) {
            const playerSymbol = currentPlayerButton.dataset.player;
            game.set_names(playerName, playerSymbol);

            if (playerSymbol === "X") {
                fistPlayerName.textContent = playerName;
                game.set_names(playerName, "X");
            } else {
                secondPlayerName.textContent = playerName;
                game.set_names(playerName, "O");
            }
            NextPlayerMoveDisplay.displayNextPlayer();
        }

        dialog.close();
        form.reset();
    });

    const NextPlayerMoveDisplay = (function () {
        function updateNextPlayer() {
            const Nextplayer = game.get_current_player();
            const nextPlayerMove = document.querySelector(".NextPlayerMove");
            console.log("Next player:", Nextplayer);

            nextPlayerMove.textContent =
                `${Nextplayer.name}` + ` ( ${Nextplayer.symbol} )'s turn`;
        }

        // Initial update
        updateNextPlayer();
        return { displayNextPlayer: updateNextPlayer };
        // Update after each move
    })();

    const resetGame = (function () {
        function resetHandler() {
            game.reset_game();
            cells.forEach((cell) => {
                cell.textContent = "";
            });
            NextPlayerMoveDisplay.displayNextPlayer();
            resetButton.style.display = "none";
            // Remove any winner announcement divs
            const announcements = document.querySelectorAll(
                ".winner-announcement"
            );
            announcements.forEach((announcement) => announcement.remove());
            fistPlayerName.textContent = "Player 1";
            secondPlayerName.textContent = "Player 2";
        }
        return { resetHandler: resetHandler };
    })();

    // Now attach the event listener AFTER resetGame is defined
    resetButton.addEventListener("click", resetGame.resetHandler);

    cells.forEach((cell) => {
        cell.addEventListener("click", () => {
            if (game.move_turn(...cell.dataset.cell.split("-").map(Number))) {
                cell.textContent =
                    game.get_current_player().symbol === "X" ? "O" : "X";

                const winner = game.check_winner();
                console.log(winner);
                console.log(gameBoard.getBoard());
                NextPlayerMoveDisplay.displayNextPlayer();

                if (winner) {
                    const div = document.createElement("div");
                    div.classList.add("winner-announcement");
                    const winnerPlayerName = winner.name
                        ? winner.name
                        : "Player";
                    div.textContent = `${winnerPlayerName} wins!`;

                    document.body.appendChild(div);
                    resetButton.style.display = "block";
                    return;
                }

                if (game.check_tie()) {
                    const div = document.createElement("div");
                    div.classList.add("winner-announcement");
                    div.textContent = `It's a tie!`;
                    document.body.appendChild(div);
                    resetButton.style.display = "block";
                    return;
                }
            } else {
                alert("Invalid move!");
            }
        });
    });
})();
