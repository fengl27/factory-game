class Pump extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 2);
        this.pumpItem = true;
    }
    
    static thingName = "Pump";

    spawn(dirId) {
        let tileType = tileTypes[grid.getTile(this.pos.x, this.pos.y)];
        if(!tileType.pumpItem) return;
        let bob = new Item(this.pos.x, this.pos.y, tileType.pumpItem);
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        items.push(bob);
    }

    update() {//runs using the item moving timer
        this.currTime --;
        if(this.currTime < 0) {
            this.currTime += this.timer;
            this.spawn(grid.getConveyorDir(this.pos.x, this.pos.y));
        }
        
        let tileType = tileTypes[grid.getTile(this.pos.x, this.pos.y)];
        this.pumpItem = tileType.pumpItem? tileType.pumpItem: false;
    }

    displayThing(pos, size) {
        ctx.drawImage(assets.pump, pos.x, pos.y, size.x, size.y);
        if(!this.pumpItem) {
            ctx.drawImage(assets.sadFace, pos.x + size.x, pos.y - size.y, size.x, size.y);
        }
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.pump, pos.x, pos.y, size.x, size.y);
    }
}