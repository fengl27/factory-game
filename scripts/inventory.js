var inventory = {
    items: null,//it gets set later
    inventorySize: 30,//num of different types you can hav
    width: 10,
    hotbarSize: 8,
    selected: 0,//id you have selected rn
    expanded: false,
    mouseItem: {type: null, amt: 0},
    get margin() { return h100 * 0.8 },
    get itemObj() {//returns an item obj
        let items = {};
        for(let i = 0; i < this.items.length; i ++) {
            if(this.items[i]) {
                if(items[this.items[i].type]) {
                    items[this.items[i].type] += this.items[i].amt;
                }
                else {
                    items[this.items[i].type] = this.items[i].amt;
                }
            }
        }
        return items;
    },
    get selectedType() {
        return this.items[this.selected]? this.items[this.selected].type: undefined;
    },
    addItem(type, amt) {
        let firstEmpty = -1;
        for(let i = 0; i < this.items.length; i ++) {
            if(firstEmpty === -1 && this.items[i] === false) {
                firstEmpty = i;
            }
            else if(this.items[i] && this.items[i].type === type) {
                this.items[i].amt += amt;
                return;
            }
        }
        //add it to the first empty slot
        this.items[firstEmpty] = {type: type, amt: amt};
    },
    drawItem(x, y, w, h, {type, amt}) {
        if(amt === 0) return;

        if(Object.keys(Item.types).includes(type)) {
            Item.types[type].display.call({
                dispRect: [x, y, w, h]
            });
        }
        else {
            //tree idk
            ctx.drawImage(assets.hammer, x, y, w, h);
        }

        if(amt > 0) {
            ctx.font = `${h100*1.5}px pixelFontSmall`;
            ctx.textAlign = "right";
            ctx.textBaseline = "bottom";

            ctx.save();
            ctx.fillStyle = "white";
            ctx.strokeStyle = "black";
            ctx.strokeText("x" + amt, x + w, y + h);
            ctx.fillText("x" + amt, x + w, y + h);
            ctx.restore();
        }
    },
    swapMouseItem(other) {
        if(this.mouseItem.amt && this.mouseItem.type === other.type) {
            let amt = other.amt + this.mouseItem.amt;
            this.mouseItem.amt = 0;
            return {type: other.type, amt: amt};
        }
        let temp = {type: this.mouseItem.type, amt: this.mouseItem.amt};
        this.mouseItem.type = other.type;
        this.mouseItem.amt  = other.amt? other.amt: 0;

        return temp;
    },
    update() {
        if(mouse.justScrolled) {
            this.selected += mouse.scrollDir;
            this.selected = (this.selected + this.hotbarSize) % this.hotbarSize;
        }
        if(getInput(Player.controls.inventory, true)) {
            this.expanded = !this.expanded;
            if(!this.expanded) {
                this.selected = this.selected % this.width;
            }
        }
        for(let i = 0; i < this.width; i ++) {
            if(getInput(i.toString(), true)) {
                let id = i === 0? this.width-1: i-1;
                this.selected = id;
            }
        }

        let {offset, tSize, width, height} = this.gridStuff;
        
        for(let y = 0; y < height; y ++) {
            for(let x = 0; x < width; x ++) {
                let p = Vect.add(offset, Vect.cMult(tSize, {x: x, y: y}));
                if(getInput("mouseLeft", true) && IsPointInAABB(mouse, p, tSize)) {
                    //you've been slected
                    this.selected = x + y * width;
                    mouse.buttons[0] = [false, false];//jnak

                    if(this.expanded) {
                        this.items[this.selected] = this.swapMouseItem(this.items[this.selected]);
                    }
                }
            }
        }
    },
    get gridStuff() {
        let height = this.expanded? this.inventorySize / this.width: 1;
        let tSize = new Vect(h100 * 6, h100 * 6);
        let totalWidth = tSize.x * this.width;
        let totalHeight = tSize.y * height;
        let offset = new Vect((canvas.width - totalWidth) / 2, canvas.height - totalHeight - h100 * 2);
        return {
            width: this.width,
            height: height,
            tSize: tSize,
            offset: offset,
            margin: this.margin
        };
    },
    ui() {
        /*
        let width = this.width;
        let height = this.expanded? this.inventorySize / this.width: 1;
        let tSize = new Vect(h100 * 6, h100 * 6);

        let totalWidth = tSize.x * width;
        let totalHeight = tSize.y * height;
        let offset = new Vect((canvas.width - totalWidth) / 2, canvas.height - totalHeight - h100 * 2);
        let margin = h100 * 0.8;
        */

        ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.strokeStyle = "rgb(48,48,48)";
        ctx.lineWidth = h100 / 2;
        
        let {offset, margin, tSize, width, height} = this.gridStuff;
        for(let y = 0; y < height; y ++) {
            for(let x = 0; x < width; x ++) {
                let p = Vect.add(offset, Vect.cMult(tSize, {x: x, y: y}));
                ctx.fillRect(p.x, p.y, tSize.x, tSize.y);
                ctx.strokeRect(p.x, p.y, tSize.x, tSize.y);
                let i = x + y * width;
                if(this.items[i]) {
                    this.drawItem(p.x + margin, p.y + margin, tSize.x - 2 * margin, tSize.y - 2 * margin, this.items[i]);
                }
            }
        }
        ctx.strokeStyle = "rgb(255, 255, 255)";
        let p = Vect.add(offset, Vect.cMult(tSize, {x: this.selected % width, y: Math.floor(this.selected / width)}));
        ctx.strokeRect(p.x, p.y, tSize.x, tSize.y);

        if(this.mouseItem.amt) {
            let size = {x: tSize.x - 2 * margin, y: tSize.y - 2 * margin};
            this.drawItem(mouse.x - size.x / 2, mouse.y - size.y / 2, size.x, size.y, this.mouseItem);

        }
    }
};
inventory.items = Array(inventory.inventorySize).fill(false);
inventory.items[0] = {type: "placeTool", amt: 1};




class Inventory {
    constructor(size) {
        this.invSize = size;
        this.items = Array(this.invSize).fill(0).map((val, idx) => {
            return {type: null, amt: 0};
        });
    }
    getItem(id) {
        if(this.items[id].amt) {
            return this.items[id];
        }
        else {
            return false;//no item here :)
        }
    }
    addItem(type, amt) {
        let empty = -1;
        for(let i = 0; i < this.items.length; i ++) {
            let item = this.getItem(i);
            if(item) {//the slot is filled
                if(item.type === type) {//if the type is right
                    this.items[i].amt += amt;//win
                    return true;
                }
            }
            else if(empty === -1) {
                empty = i;//yayy empty slot
            }
        }
        //:sob: lonely
        if(empty === -1) return false;//INVENTORY IS FULL
        this.items[empty].type = type;
        this.items[empty].amt = amt;
        return true;
    }
    canAddItem(type, amt) {
        let empty = -1;
        for(let i = 0; i < this.items.length; i ++) {
            let item = this.getItem(i);
            if(item) {//the slot is filled
                if(item.type === type) {//if the type is right
                    return true;
                }
            }
            else if(empty === -1) {
                empty = i;//yayy empty slot
            }
        }
        //:sob: lonely
        if(empty === -1) return false;//INVENTORY IS FULL
        return true;
    }
}