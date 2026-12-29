class Machine {
    constructor(x, y, id, timer) {
        this.pos = new Vect(x, y);
        this.timer = timer;
        this.currTime = 1;
        this.id = id;
        this.isUi = false;
        this.uiThing = false;

        this.dead = false;
    }

    static thingName = "undefined lol";

    canEnter(item) {
        return false;
    }
    
    onEnter(item) {
        return false;//don't let it enter
    }

    onClick() {
        this.isUi = !this.isUi;
        if(this.isUi) {
            this.ui();
        }
        else {
            this.deleteUi();
        }
    }

    update() {//runs using the item moving timer
        this.currTime --;
        if(this.currTime < 0) {
            this.currTime += this.timer;
            this.spawn(grid.getConveyorDir(this.pos.x, this.pos.y));
        }
    }

    spawn(dirId) {
        let bob = new Item(this.pos.x, this.pos.y, "default");
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        items.push(bob);
    }

    die() {
        if(this.isUi) {
            this.deleteUi();
        }
        this.dead = true;
    }

    ui() {
        //nothing
        this.uiThing = new Popup(Vect.cMult({x: this.pos.x + 1.5, y: this.pos.y - 0.5}, grid.tileSize), Vect.cMult({x: 2, y: 2}, grid.tileSize));
        popups.push(this.uiThing);
    }

    deleteUi() {
        this.uiThing.dead = true;
        this.uiThing = false;
    }

    displayThing(pos, size, isIcon) {
        ctx.save();
        if(isIcon!==true) goofySquish(pos.x, pos.y, size.x, size.y, this.pos.x*11+this.pos.y*7)
        else {
            ctx.translate(pos.x, pos.y);
        }
        let px = isIcon===true?0: 64*(Math.floor(Date.now()/250)%4);
        ctx.drawImage(assets.tree, px, 0, 64, 64, 0, 0, size.x, size.y);
        //ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        ctx.restore();
    }

    static displayIcon(pos, size) {
        this.prototype.displayThing(pos, size, true);
    }
}