class Unboxer extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 0);
        this.spawnThing = {};
        this.dispThing = false;

        this.animPhase = 0;
        this.animPhaseSpeed = 1;
    }
    
    static thingName = "Unboxer";

    canEnter(item) {
        return item.type === "crate";
    }

    onEnter(item) {
        if(!this.canEnter(item)) return;
        this.spawnThing = item.crateItem;//it's getting deleted anyway, no need to shallow copy
    }

    display() {
        this.animPhase += this.animPhaseSpeed;
        this.animPhaseSpeed += ((this.dispThing? 2: 1) - this.animPhaseSpeed) / 10;
    }

    update() {
        this.dispThing = this.spawnThing.amt > 0;
        if(this.spawnThing.amt > 0) {
            let spawnAmt = Math.min(this.spawnThing.amt, this.spawnThing.releaseSpeed);
            this.spawnThing.amt -= spawnAmt;

            let bob = new Item(this.pos.x, this.pos.y, this.spawnThing.type);
            let dirId = grid.getConveyorDir(this.pos.x, this.pos.y);
            bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
            bob.amount = spawnAmt;
            items.push(bob);
        }
    }

    displayThing(pos, size) {
        ctx.save();
        goofySquish(pos.x, pos.y, size.x, size.y, this.pos.x*11+this.pos.y*7, {
            phase: this.animPhase,
            rotMult: lerp(1, 0.6, this.animPhaseSpeed-1),
            scaleMult: lerp(1, 1.5, this.animPhaseSpeed-1),
            speedMult: 1
        });
        let px = 64*(Math.floor(Date.now()/250)%2);
        let py = (1-this.dispThing)*64;
        ctx.drawImage(assets.unboxer, px, py, 64, 64, 0, 0, size.x, size.y);
        //ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        ctx.restore();
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.unboxer, 0, 0, 64, 64, pos.x, pos.y, size.x, size.y);
    }
}