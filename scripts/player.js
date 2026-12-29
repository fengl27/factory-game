class Player {

    static controls = {
        left: "a",
        right: "d",
        up: "w",
        down: "s",
        walk: "shift",
        placerUi: "q",
        inventory: "e"
    };
    static gravity = new Vect(0, 0.05);

    static speed = 0.2;
    static sprintSpeed = 0.4;

    constructor(x, y) {
        this.pos = new Vect(x, y);
        this.vel = new Vect();
        this.size = new Vect(4, 4);

        this.moving = false;
        this.faceDir = 1;//1 or -1

        this.money = 0;
    }

    get center() {
        return Vect.add(this.pos, Vect.div(this.size, 2));
    }

    input(inputName, isJustPressed) {
        return getInput(Player.controls[inputName], isJustPressed);
    }

    display() {
        let pos = cam.toScreen(this.pos);
        /*

        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(pos.x + cam.scale * 0.7, pos.y + cam.scale * 0.4, this.size.x * cam.scale, this.size.y * cam.scale);

        ctx.fillStyle = "rgb(255, 125, 0)";
        ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
        */
        let squish = Math.sin(Date.now() / 500);
        let spin = 0;
        if(this.moving) {
            spin = Math.sin(Date.now() / 50);
            squish = -Math.cos(Date.now() / 50)*0.8;
        }

        ctx.save();
        ctx.translate(pos.x + 0.5*this.size.x*cam.scale, pos.y + this.size.y*cam.scale);
        ctx.scale((1 - 0.05 * squish) * -this.faceDir, 1 + 0.1 * squish);
        ctx.rotate(spin * 0.2);
        ctx.drawImage(assets.bob, -this.size.x*cam.scale*0.5, -this.size.y*cam.scale, this.size.x*cam.scale, this.size.y*cam.scale);
        ctx.restore();
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.beginPath();
        ctx.roundRect(pos.x + cam.scale * 0.2, pos.y + (this.size.y - 0.3) * cam.scale, (-0.4 + this.size.x) * cam.scale, 0.6 * cam.scale, 0.4*cam.scale);
        ctx.fill();
    }

    ui() {
        ctx.fillStyle = "rgb(255, 255, 0)";
    }

    senseCollisionPoint(px, py) {
        let gridPos = grid.roundToGrid(px, py);
        //console.log(grid.getMap(gridPos.x, gridPos.y, grid.machines, false));
        return tileTypes[grid.getTile(gridPos.x, gridPos.y)].isSolid || grid.getMap(gridPos.x, gridPos.y, grid.machines, false);
    }

    senseCollision() {
        let points = [
            this.pos,
            {x: this.pos.x + this.size.x, y: this.pos.y              },
            {x: this.pos.x              , y: this.pos.y + this.size.y},
            {x: this.pos.x + this.size.x, y: this.pos.y + this.size.y},
        ];

        for(let i = 0; i < points.length; i ++) {
            if(this.senseCollisionPoint(points[i].x, points[i].y)) {
                return true;
            }
        }
        return false;
    }

    getConveyorDir() {
        let points = [
            this.pos,
            {x: this.pos.x + this.size.x, y: this.pos.y              },
            {x: this.pos.x              , y: this.pos.y + this.size.y},
            {x: this.pos.x + this.size.x, y: this.pos.y + this.size.y},
        ];

        let dir = new Vect();
        let num = 0;
        for(let i = 0; i < points.length; i ++) {
            let gridPos = grid.roundToGrid(points[i].x, points[i].y);
            if(!tileTypes[grid.getTile(gridPos.x, gridPos.y)].isConveyor) continue;//not a conveyor
            dir.add(dirs[grid.getConveyorDir(gridPos.x, gridPos.y)]);
            num ++;
        }
        return Vect.mult(dir, grid.tileSize.x/60/num);
    }

    update(canMove=true) {
        let cDir = this.getConveyorDir();
        this.vel.sub(cDir);
        if((cDir.x || cDir.y) && Vect.dot(this.vel, cDir) > 0) {
            this.vel.mult(0.9);
        }
        else {
            this.vel.mult(0.85);
        }
        if(this.input("walk")) {
            this.vel.mult(0.7);
        }
        this.vel.add(cDir);

        let moveVect = new Vect(
            this.input("right") - this.input("left"),
            this.input("down")  - this.input("up")
        );
        if(!canMove) moveVect.mult(0);

        if(moveVect.x) {
            this.faceDir = moveVect.x;
        }
        this.moving = !!moveVect.x || !!moveVect.y;

        moveVect.normalize();
        let speed = this.input("walk")? Player.speed: Player.sprintSpeed;
        this.vel.add(Vect.mult(moveVect, speed));

        cam.targetScaleMult = this.input("walk")? 1.4: 1;

        //MOVING
        this.pos.y += this.vel.y;
        if(this.senseCollision()) {
            let lim = 15;
            while(this.senseCollision() && --lim >= 0) {
                this.pos.y -= this.vel.y / 10;
            }
            if(this.vel.y < 0) this.jumpTimer = 0;
            else if(this.vel.y > 0.00001)this.airTimer = 0;
            this.vel.y = 0;
        }
        
        this.pos.x += this.vel.x;
        if(this.senseCollision()) {
            let lim = 15;
            while(this.senseCollision() && --lim >= 0) {
                this.pos.x -= this.vel.x / 10;
            }
            this.vel.x = 0;
        }
    }

    moveCamera() {
        let diff = Vect.sub(this.center, cam.pos);
        diff.mult(0.1);
        cam.pos.add(diff);
    }

    go(canMove) {
        this.update(canMove);
        this.display();
    }
}

var player = new Player(0, 0);