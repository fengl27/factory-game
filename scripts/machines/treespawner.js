class TreeSpawner extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 15);
    }
    
    static thingName = "Tree spawner";

    spawn(dirId) {
        let bob = new Item(this.pos.x, this.pos.y, "crate");
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        bob.crateItem = {type: "log", amt: 5, releaseSpeed: 1};
        items.push(bob);
    }
}