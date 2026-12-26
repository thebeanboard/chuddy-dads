# Chuddy Dads

Get Gus and Hank back in shape in a 24-prompt sprint. Feed them apples and broccoli, knock out curls and squats, and race the clock or another player.

**[Download Chuddy Dads.html](https://github.com/thebeanboard/chuddy-dads/raw/refs/heads/main/Chuddy%20Dads.html)** and open the saved file in your browser. The game fits in one file. Solo and local races work offline.

![Chuddy Dads title screen with Gus lifting a dumbbell and Hank holding broccoli in the backyard](docs/chuddy-dads.png)

## How to play

After the countdown, match the picture above your dad by pressing a key or tapping the corresponding button. A wrong move freezes your controls for half a second. Finish all 24 prompts as fast as you can.

| Action | Solo, online, or local P1 | Local P2 |
| --- | :---: | :---: |
| Apple | A | J |
| Greens | S | K |
| Curl | D | L |
| Squat | F | ; |

- **1 Player** saves your best time in the current browser.
- **2 Local** lets two players race on one keyboard. Both get the same prompts in the same order.
- **Online** puts each player on their own device. Both use **A S D F** and control the dad on the left.

Press **Esc** to pause or resume a solo or local race. **Esc leaves an online race.**

## Race online

Both players need an internet connection and a copy of the game. You can send a friend the same HTML file you downloaded.

1. Choose **Online → Create Room**. Tap the six-character code to copy it, send it to your friend, and keep the room open.
2. Have your friend choose **Online → Join Room**, enter the code, and select **Join**.
3. The countdown starts automatically when you connect. After the race, both players can select **Rematch** to go again.

For a random opponent, choose **Online → Quick Match**. You'll pair with someone else who selected Quick Match. Players sitting at the main menu stay out of the queue.

Online play uses PeerJS's public signaling service to connect browsers. A peer-to-peer connection can expose your IP address to your opponent. If a connection times out, try another network. If a room is unavailable, ask the host to create a fresh code.

## Run from source

Clone the repository and open [index.html](index.html) in a browser. Keep the other files alongside it. The game runs without a build step or local server.

Edit [index.html](index.html) for gameplay, drawing, and controls, or [online.js](online.js) for matchmaking and race synchronization. To rebuild the standalone file after editing, run the following from the repository root.

```sh
python3 bundle.py
```

The script uses only the Python standard library. It embeds the scripts, font, and license notices into `Chuddy Dads.html`. Open that file to check the result and commit it with your source changes.

## Credits

- Jersey 10 by the Soft Type Project Authors · [SIL Open Font License](OFL.txt)
- PeerJS · [MIT License](PeerJS-LICENSE.txt)
