const config = {
    type: Phaser.AUTO,
    width: 900,
    height: 500,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: { preload: preload, create: create, update: update }
};

const game = new Phaser.Game(config);
let qb, ball, receiver, defender, trajectoryLine;
let gameData = { username: "", careerTDs: 0, highscore: 0 };
let isBallFlying = false;

function preload() {}

function create() {
    // --- DATA LOADING ---
    const localData = localStorage.getItem('redzone_rumble_save');
    if (localData) {
        gameData = JSON.parse(localData);
    } else {
        gameData.username = prompt("Welcome to Redzone Rumble! Enter Coach Name:") || "Rookie";
        saveStats();
    }

    // --- FIELD VISUALS ---
    this.add.rectangle(450, 250, 900, 500, 0x27ae60); // Grass
    this.add.rectangle(50, 250, 100, 500, 0x2ecc71);  // Home Endzone
    this.add.rectangle(850, 250, 100, 500, 0x2ecc71); // Score Endzone
    
    // UI
    this.add.text(450, 30, "REDZONE RUMBLE", { fontSize: '32px', bold: true, fill: '#fff' }).setOrigin(0.5);
    this.statsDisplay = this.add.text(20, 460, `Coach: ${gameData.username} | Career TDs: ${gameData.careerTDs}`, { fontSize: '18px', fill: '#fff' });

    // --- PLAYERS ---
    qb = this.add.rectangle(150, 250, 30, 30, 0x3498db); // QB
    this.physics.add.existing(qb);

    receiver = this.add.rectangle(600, 100, 25, 25, 0xffffff); // WR
    this.physics.add.existing(receiver);
    receiver.body.setVelocityY(200);
    receiver.body.setCollideWorldBounds(true, 0, 1);

    defender = this.add.rectangle(500, 250, 25, 25, 0xe74c3c); // Defender (Red)
    this.physics.add.existing(defender);
    defender.body.setVelocityY(-150);
    defender.body.setCollideWorldBounds(true, 0, 1);

    ball = this.add.circle(150, 250, 7, 0xe67e22); // Football
    this.physics.add.existing(ball);
    ball.setVisible(false);

    // --- INPUTS ---
    trajectoryLine = this.add.graphics();
    this.input.on('pointerdown', () => { if(!isBallFlying) this.isAiming = true; });

    this.input.on('pointerup', (pointer) => {
        if (this.isAiming) {
            this.isAiming = false;
            isBallFlying = true;
            trajectoryLine.clear();
            ball.setPosition(qb.x, qb.y).setVisible(true);
            
            let angle = Phaser.Math.Angle.Between(qb.x, qb.y, pointer.x, pointer.y);
            let speed = Phaser.Math.Distance.Between(qb.x, qb.y, pointer.x, pointer.y) * 2.2;
            this.physics.velocityFromRotation(angle, speed, ball.body.velocity);
        }
    });

    // --- OVERLAP LOGIC (Results) ---
    // 1. TOUCHDOWN
    this.physics.add.overlap(ball, receiver, () => {
        if(isBallFlying) {
            gameData.careerTDs++;
            saveStats();
            alert("TOUCHDOWN!");
            this.scene.restart();
            isBallFlying = false;
        }
    });

    // 2. INTERCEPTION
    this.physics.add.overlap(ball, defender, () => {
        if(isBallFlying) {
            alert("INTERCEPTED! Turnover.");
            this.scene.restart();
            isBallFlying = false;
        }
    });
}

function update() {
    // Show aiming line
    if (this.isAiming) {
        trajectoryLine.clear();
        trajectoryLine.lineStyle(3, 0xffffff, 0.6);
        trajectoryLine.lineBetween(qb.x, qb.y, this.input.activePointer.x, this.input.activePointer.y);
    }

    // Ball out of bounds reset
    if (isBallFlying && (ball.x > 900 || ball.x < 0 || ball.y > 500 || ball.y < 0)) {
        isBallFlying = false;
        this.scene.restart();
    }
}

function saveStats() {
    localStorage.setItem('redzone_rumble_save', JSON.stringify(gameData));
}
/ 1. Listen for the Ctrl + Q keyboard combo
this.input.keyboard.on('keydown-Q', (event) => {
    if (event.ctrlKey) {
        activateSuperThrow();
    }
});

function activateSuperThrow() {
    // Make something "cool" happen visually
    qb.setTint(0xff0000); // Turn the QB red to show power is active
    
    // Set a flag or alert the player
    console.log("SUPER THROW ACTIVATED");
    
    // You can also add a popup on the screen
    let powerUpText = game.scene.scenes[0].add.text(450, 250, "POWER ACTIVE!", { 
        fontSize: '64px', 
        fill: '#ff0' 
    }).setOrigin(0.5);
    
    // Make the text disappear after 1 second
    setTimeout(() => { powerUpText.destroy(); }, 1000);
}
