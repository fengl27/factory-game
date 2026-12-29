//it's a sawmill :sob:
class Sawmill extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 2);

        this.slot = {type: false, amt: 0};

        this.uiProgressBar = null;

        this.progress = 0;
        this.spawning = false;
        
        this.animPhase = 0;
        this.animPhaseSpeed = 1;
    }
    
    static thingName = "Sawmill";

    canEnter(item) {
        let typeThing = Item.types[item.type];
        if(!typeThing.isPlankable) return false;//don't allow
        if(this.slot.amt > 0 && this.slot.type !== item.type) return false;//inventory full (the inventory is literally 1 slot)

        return true;
    }

    onEnter(item) {
        if(!this.canEnter(item)) {
            console.log("heyyyyyyyy");
            return false;
        }
        //wow stupid code with stupid
        //it works tho
        //even accounts for if slot.amt < 0 which never happesns (i hope)
        this.slot.type = item.type;
        this.slot.amt = Math.max(this.slot.amt, 0) + item.amount;
    }

    update() {
        if(this.spawning) {
            this.progress ++;
            if(this.progress === this.timer) {
                this.spawning = false;
                this.progress = 0;
                this.spawn(grid.getConveyorDir(this.pos.x, this.pos.y));
            }
        }
        if(!this.spawning && this.canSpawn()) {
            this.spawning = true;
        }
    }
    
    display() {
        //just the bar :)
        if(this.isUi) {
            this.uiProgressBar.value = (this.progress + this.spawning * (1 - timers.currTimer / timers.moveDelay)) / this.timer;//smoothen this eventually
        }
        
        this.animPhase += this.animPhaseSpeed;
        this.animPhaseSpeed += ((this.canSpawn()? 2: 1) - this.animPhaseSpeed) / 10;
    }

    canSpawn() {
        return this.slot.amt > 0;
    }

    spawn(dirId) {
        let typeThing = Item.types[this.slot.type];
        let bob = new Item(this.pos.x, this.pos.y, typeThing.plankOutput);
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        bob.amount = typeThing.plankAmt;
        items.push(bob);
        this.slot.amt --;
    }

    die() {
        this.dead = true;
        let invItems = this.inventory.items;
        for(let i = 0; i < invItems.length; i ++) {
            if(invItems[i].amt) {
                let bob = new Item(this.pos.x, this.pos.y, invItems[i].type);
                bob.amount = invItems[i].amt;
                items.push(bob);
            }
        }
    }

    ui() {
        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 2, y: this.pos.y + 1.5}, grid.tileSize), Vect.cMult({x: 2.6, y: 2.6}, grid.tileSize));
        
        let thing = new ItemPopup(Vect.cMult({x: 0.8, y: 0.8}, grid.tileSize), grid.tileSize, this.slot);

        this.uiThing.addChild(thing);
        
        let bar = new ProgressBar({x: grid.tileSize.x/4, y: grid.tileSize.y/4}, {x: 2.1*grid.tileSize.x, y: 1}, false, false, "rgb(192, 189, 33)", "rgb(170, 170, 170)");
        this.uiThing.addChild(bar);

        this.uiProgressBar = bar;

        popups.push(this.uiThing);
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
        ctx.drawImage(assets.sawmill, px, 0, 64, 64, 0, 0, size.x, size.y);
        ctx.restore();
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.sawmill, 0, 0, 64, 64, pos.x, pos.y, size.x, size.y);
    }
}