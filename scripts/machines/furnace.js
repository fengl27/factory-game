class Furnace extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 5);

        this.fuel = {type: false, amt: 0};
        this.inventory = {type: false, amt: 0};
        this.fuelUseCount = 0;

        this.progress = 0;

        this.animPhase = 0;
        this.animPhaseSpeed = 1;
        
        this.uiStuff = {
            progressBar: null,
            fuelDisp: null,
            invDisp: null,
            fuelThing: null,
            invThing: null
        };
    }
    
    static thingName = "Furnack";

    canEnter(item) {
        let typeThing = Item.types[item.type];
        return (typeThing.isFuel && this.fuel.type===item.type) || (typeThing.isSmeltable && this.inventory.type===item.type);
    }

    onEnter(item) {
        if(!this.canEnter(item)) return false;
        let typeThing = Item.types[item.type];

        if(typeThing.isFuel && (this.fuel.type === item.type)) {
            if(typeThing.isSmeltable && this.inventory.type === item.type && this.fuel.amt > this.inventory.amt) {
                //it's both (like smelting coal with coal)
                this.inventory.amt += item.amount;
            }
            else {
                this.fuel.amt += item.amount;
            }
        }
        else if(typeThing.isSmeltable && this.inventory.type === item.type) {
            this.inventory.amt += item.amount;
        }
    }

    update() {
        if(this.spawning) {
            this.progress ++;
            if(!this.canSpawn()) {
                this.progress = 0;
                this.spawning = false;
            }
            else if(this.progress === this.timer) {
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
            this.uiStuff.progressBar.value = (this.progress + this.spawning * (1 - timers.currTimer / timers.moveDelay)) / this.timer;//smoothen this eventually
        }

        this.animPhase += this.animPhaseSpeed;
        this.animPhaseSpeed += ((this.canSpawn()? 2: 1) - this.animPhaseSpeed) / 10;
    }

    canSpawn() {
        return this.inventory.amt>0 && this.fuel.amt>0;
    }

    spawn(dirId) {
        /*
        for(let i in this.inventory) {
            let typeThing = Item.types[i];
            if(typeThing.isPlankable && this.inventory[i] > 0) {
                let bob = new Item(this.pos.x, this.pos.y, typeThing.plankOutput);
                bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
                bob.amount = typeThing.plankAmt;
                items.push(bob);
                this.inventory[i] --;
                return true;
            }
        }
        */
        if(this.inventory.amt && this.fuel.amt) {
            //make a dude
            let typeThing = Item.types[this.inventory.type];
            let bob = new Item(this.pos.x, this.pos.y, typeThing.smeltOutput);
            bob.lastDir = Vect.get(dirs[dirId]);
            bob.amount = typeThing.smeltAmt;
            items.push(bob);

            //subtract from inv / fuel
            this.inventory.amt --;
            this.fuelUseCount ++;
            if(this.fuelUseCount === Item.types[this.fuel.type].fuelAmt) {
                this.fuel.amt --;
                this.fuelUseCount = 0;
            }
            return true;
        }
        return false;
    }

    changeFuelType(newType) {
        if(this.fuel.type === newType) return;//no change
        if(this.fuel.amt) {
            //EJECT
            let dirId = grid.getConveyorDir(this.pos.x, this.pos.y);
            let bob = new Item(this.pos.x, this.pos.y, this.fuel.type);
            bob.lastDir = Vect.get(dirs[dirId]);
            bob.amount = this.fuel.amt;
            items.push(bob);
            this.fuel.amt = 0;
        }
        this.fuel.type = newType;
    }

    changeInvType(newType) {
        if(this.inventory.type === newType) return;//no change
        if(this.inventory.amt) {
            //EJECT
            let dirId = grid.getConveyorDir(this.pos.x, this.pos.y);
            let bob = new Item(this.pos.x, this.pos.y, this.inventory.type);
            bob.lastDir = Vect.get(dirs[dirId]);
            bob.amount = this.inventory.amt;
            items.push(bob);
            this.inventory.amt = 0;
        }
        this.inventory.type = newType;
    }

    die() {
        //wow i already coded it for me yay
        this.changeFuelType(false);
        this.changeInvType(false);
        this.dead = true;
    }

    ui() {
        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 2, y: this.pos.y + 1.5}, grid.tileSize), Vect.cMult({x: 5, y: 5}, grid.tileSize));
        
        let fuelThing = new staticTypeItemPopup(Vect.cMult({x: 3.2, y: 2.8}, grid.tileSize), grid.tileSize,  this.fuel);
        let invThing  = new staticTypeItemPopup(Vect.cMult({x: 3.2, y: 0.8}, grid.tileSize), grid.tileSize,  this.inventory);

        let fuelDisp = new ItemDisplay(Vect.cMult({x: 0.8, y: 2.8}, grid.tileSize), grid.tileSize, this.fuel.type);
        let invDisp  = new ItemDisplay(Vect.cMult({x: 0.8, y: 0.8}, grid.tileSize), grid.tileSize, this.inventory.type);

        fuelDisp.machineThing = this;
        invDisp.machineThing = this;

        fuelDisp.onValueChange = function() {
            this.machineThing.changeFuelType(this.itemType);
        }
        invDisp.onValueChange = function() {
            this.machineThing.changeInvType(this.itemType);
        }

        let bar = new ProgressBar({x: grid.tileSize.x/4, y: grid.tileSize.y/4}, {x: 4.5*grid.tileSize.x, y: 1}, false, false, "rgb(192, 189, 33)", "rgb(170, 170, 170)");
        
        this.uiThing.addChild(fuelThing);
        this.uiThing.addChild(invThing);
        this.uiThing.addChild(fuelDisp);
        this.uiThing.addChild(invDisp);

        this.uiThing.addChild(bar);
        this.uiStuff.progressBar = bar;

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
        let px = 64*(Math.floor(Date.now()/250)%4);
        let py = this.canSpawn()*64;
        ctx.drawImage(assets.furnace, px, py, 64, 64, 0, 0, size.x, size.y);
        //ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        ctx.restore();

        if(!this.fuel.type || !this.inventory.type) {
            ctx.drawImage(assets.sadFace, pos.x + size.x, pos.y - size.y, size.x, size.y);
        }
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.furnace, 0, 64, 64, 64, pos.x, pos.y, size.x, size.y);
    }
}