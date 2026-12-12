# Tic-Tac-Toe Link

Two-player tic-tac-toe across two computers: https://gamesbyrusko.com/TicTacToe/

1. Computer one: open the page, press **Host a game**. A four-letter code appears.
2. Computer two: open the same page, type the code, press **Join** (or open the invite link).

The host's browser is the master: it holds the board, checks every move and sends the result to the guest.
There is no game server. PeerJS (bundled, MIT) uses its free public service to introduce the two browsers,
then they talk directly over WebRTC. Either player can refresh and reconnect; if the host refreshes, the score resets.

To run locally: `python -m http.server` in the repo root, then open `/TicTacToe/`.
