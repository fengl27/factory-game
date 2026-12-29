class CoalSpawner extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 20);
    }
    
    static thingName = "Coal spawner";

    spawn(dirId) {
        let bob = new Item(this.pos.x, this.pos.y, "crate");
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        bob.crateItem = {type: "coal", amt: 10, releaseSpeed: 2};
        items.push(bob);
    }
    
    displayThing(pos, size) {
        ctx.drawImage(assets.coalMine, pos.x, pos.y, size.x, size.y);
    }
}