class Popup {
    static displayPopups() {
        for(let i = 0; i < popups.length; i ++) {
            popups[i].display();
        }
    }
    static updatePopups() {
        for(let i = popups.length-1; i >= 0; i --) {
            if(popups[i].update) {
                popups[i].update();
            }
            if(getInput("mouseLeft", true) && IsPointInAABB(cam.toGlobal(mouse), popups[i].pos, popups[i].size)) {
                popups[i].onclick();
                console.log("i clicked something!");
            }
            if(popups[i].dead) {
                popups.splice(i, 1);
                i --;
            }
        }
    }
    constructor(offset, size) {
        this.offset = Vect.get(offset);
        this.parentPos = new Vect();
        this.parent = null;
        this.size = Vect.get(size);

        this.children = [];

        this.onValueChange = null;//it's a callback function!!
    }

    get pos() {
        return Vect.add(this.offset, this.parentPos);
    }

    addChild(chld) {
        this.children.push(chld);
        chld.addParent(this);
    }

    addParent(parent) {
        this.parentPos = parent.pos;
        this.parent = parent;
    }

    displayChildren() {
        for(let i = 0; i < this.children.length; i ++) {
            this.children[i].display();
        }
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            ctx.fillStyle = "rgb(60, 60, 60)";
            ctx.strokeStyle = "black";
            ctx.lineWidth = cam.scale * 1;
            ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
            ctx.strokeRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
        }

        this.displayChildren();
    }

    onclick() {
        for(let i = 0; i < this.children.length; i ++) {
            if(IsPointInAABB(cam.toGlobal(mouse), this.children[i].pos, this.children[i].size)) {
                this.children[i].onclick();
            }
        }
        mouse.buttons[0][1] = false;
    }
}
class ImagePopup extends Popup {
    constructor(pos, size, img, imgPos, imgSize) {
        super(pos, size);
        this.img = img;
        this.imgStuff = {pos: imgPos, size: imgSize};
    }

    display() {
        let pos = cam.toScreen(this.pos);
        //if in screem
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw img
            ctx.drawImage(this.img, this.imgStuff.pos.x, this.imgStuff.pos.y, this.imgStuff.size.x, this.imgStuff.size.y, pos.x, pos.y, this.size.x*cam.scale, this.size.y*cam.scale);
        }
    }
}
class ItemPopup extends Popup {
    constructor(pos, size, item) {
        super(pos, size);
        this.item = item || {type:null,amt:0};
        this.static = false;
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            ctx.fillStyle = "rgb(180, 180, 180)";
            ctx.strokeStyle = "rgb(48,48,48)";
            ctx.lineWidth = h100 / 2;
            ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
            if(this.item.amt) {
                inventory.drawItem(
                    pos.x + inventory.margin,
                    pos.y + inventory.margin,
                    this.size.x * cam.scale - 2 * inventory.margin,
                    this.size.y * cam.scale - 2 * inventory.margin,
                    this.item
                );
            }
        }

        this.displayChildren();
    }

    onclick() {
        if(!this.static) {
            let newItem = inventory.swapMouseItem(this.item);
            this.item.type = newItem.type;
            this.item.amt  = newItem.amt;
            console.log("ITEM IS " + this.item.type + ", " + this.item.amt);

            if(this.onValueChange) this.onValueChange();//the value has indeebd changed (idc about false positives so i don't check for them)
        }
        super.onclick();
    }
}

class staticTypeItemPopup extends ItemPopup {
    constructor(pos, size, item) {
        super(pos, size, item);
    }

    onclick() {
        if(inventory.mouseItem.amt && inventory.mouseItem.type === this.item.type) {
            //explode
            this.item.amt += inventory.mouseItem.amt;
            inventory.mouseItem.amt = 0;

            console.log("i have more item now");
        }
        else if(inventory.mouseItem.amt === 0) {
            //swap
            inventory.mouseItem.type = this.item.type;
            inventory.mouseItem.amt = this.item.amt;
            this.item.amt = 0;

            console.log("nooooo my items");
        }
        console.log("ITEM IS " + this.item.type + ", " + this.item.amt);

        if(this.onValueChange) this.onValueChange();//the value has indeebd changed (idc about false positives so i don't check for them)

        Popup.prototype.onclick.call(this);//:skull:
    }
}

class ItemDisplay extends Popup {
    constructor(pos, size, type=false) {
        super(pos, size);
        this.itemType = type;
        this.static = false;
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            ctx.fillStyle = "rgb(180, 180, 180)";
            ctx.strokeStyle = "rgb(48,48,48)";
            ctx.lineWidth = h100 / 2;
            ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
            if(this.itemType) {
                inventory.drawItem(
                    pos.x + inventory.margin,
                    pos.y + inventory.margin,
                    this.size.x * cam.scale - 2 * inventory.margin,
                    this.size.y * cam.scale - 2 * inventory.margin,
                    {type: this.itemType, amt: -1}
                );
            }
        }

        this.displayChildren();
    }

    onclick() {
        if(!this.static) {
            let oldItemType = this.itemType;
            if(inventory.mouseItem.amt) { 
                this.itemType = inventory.mouseItem.type;
            }
            else {
                this.itemType = false;
            }

            console.log(this.itemType);

            if(this.onValueChange) this.onValueChange(oldItemType);//the value has indeebd changed
        }
        super.onclick();
    }
}

class ProgressBar extends Popup {
    constructor(pos, size, isVertical, isFlipped, col, bgCol, stuff={}) {
        super(pos, size);
        this.isVertical = isVertical;
        this.isFlipped = isFlipped;
        this.col = col;
        this.bgCol = bgCol || "rgb(48,48,48)";
        this.value = 0;//0 is empty, 1 is full

        this.lineWidth = stuff.outlineSize || 1;
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            ctx.fillStyle = this.bgCol;
            ctx.strokeStyle = "black";
            ctx.lineWidth = cam.scale * this.lineWidth;
            ctx.strokeRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);//strokerect first
            ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);

            ctx.fillStyle = this.col;
            if(this.isVertical) {
                let h = this.size.y * cam.scale;
                ctx.fillRect(pos.x, pos.y + this.isFlipped * h * (1 - this.value), this.size.x * cam.scale, h * this.value);
            }
            else {
                let w = this.size.x * cam.scale;
                ctx.fillRect(pos.x + this.isFlipped * w * (1 - this.value), pos.y, w * this.value, this.size.y * cam.scale);
            }
        }

        this.displayChildren();
    }
}

class NumberPopup extends Popup {
    constructor(pos, size, num, min, max) {//max is inclusive because i'm a weirdo
        super(pos, size);
        this.num = num || 0;
        this.min = min || 0;
        this.max = max || 32;
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            ctx.fillStyle = "rgb(180, 180, 180)";
            ctx.strokeStyle = "rgb(0,0,0)";
            ctx.lineWidth = h100 / 2;
            ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);

            ctx.fillStyle = "rgb(100,100,100)";
            ctx.fillRect(pos.x, pos.y + this.size.y * cam.scale * 0.7, this.size.x*cam.scale, this.size.y*cam.scale*0.3);

            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.scale(this.size.x*cam.scale, this.size.y*cam.scale);
            
            ctx.fillStyle = IsPointInAABB(mouse, pos, {x: this.size.x*cam.scale*0.5, y: this.size.y*cam.scale})? "rgb(14, 118, 14)": "black";
            ctx.beginPath();
            ctx.moveTo(0.35, 0.75);
            ctx.lineTo(0.2 , 0.85);
            ctx.lineTo(0.35, 0.95);
            ctx.fill();

            ctx.fillStyle = IsPointInAABB(mouse, {x: pos.x+this.size.x*cam.scale*0.5, y:pos.y}, {x: this.size.x*cam.scale*0.5, y: this.size.y*cam.scale})? "rgb(14, 118, 14)": "black";
            ctx.beginPath();
            ctx.moveTo(0.65, 0.75);
            ctx.lineTo(0.8,  0.85);
            ctx.lineTo(0.65, 0.95);
            ctx.fill();
            ctx.restore();
            
            ctx.strokeRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);
            
            ctx.textAlign = "center";
            ctx.textBaseline = "hanging";

            ctx.fillStyle = "rgb(20,20,20)";
            ctx.font = this.size.y*cam.scale*1.15 + "px pixelFont";

            ctx.fillText(this.num, pos.x + this.size.x * cam.scale * 0.53, pos.y + this.size.y*cam.scale*0.05);
        }
    }

    onclick() {
        let mPos = cam.toGlobal(mouse);
        if(mPos.x < this.pos.x + this.size.x / 2) {
            this.num --;
        }
        else {
            this.num ++;
        }

        if(this.num < this.min) this.num += (this.max - this.min + 1);
        if(this.num > this.max) this.num -= (this.max - this.min + 1);

        if(this.onValueChange) this.onValueChange();//the value has indeebd changed (idc about false positives so i don't check for them)

        super.onclick();
    }
}

class TextPopup extends Popup {
    constructor(pos, size, fSize, text = "und.", align="left", vAlign="bottom", col=false) {
        super(pos, size);
        this.text = text;
        this.fontSize = fSize || this.size.y;
        this.tAlign = align;
        this.vAlign = vAlign;
        this.col = col;
    }

    display() {
        let pos = cam.toScreen(this.pos);
        if(pos.x + this.size.x * cam.scale > 0 && pos.y + this.size.y * cam.scale > 0 && pos.x < canvas.width && pos.y < canvas.height) {
            //draw ar ectangesgjpaio
            //debug escargot
            //ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
            //ctx.fillRect(pos.x, pos.y, this.size.x * cam.scale, this.size.y * cam.scale);

            //drwa a word
            ctx.strokeStyle = "black";
            ctx.lineWidth = cam.scale/5;
            ctx.fillStyle = this.col? this.col: "white";
            ctx.textAlign = this.tAlign;
            ctx.textBaseline = this.vAlign === "bottom"? "alphabetic": "hanging";
            ctx.font = (this.fontSize * cam.scale) + "px pixelFont";

            let x = pos.x + this.size.x*cam.scale*(this.tAlign === "left"? 0: this.tAlign === "right"? 1: 0.5);
            let y = pos.y + (this.vAlign === "bottom"? this.size.y * cam.scale: 0);
            
            ctx.strokeText(this.text, x, y);
            ctx.fillText  (this.text, x, y);
        }
    }
}

var popups = [];
/*
(function(global) {
    let parent = new Popup(new Vect(50, 50), new Vect(50, 30));
    let child = new ItemPopup(new Vect(5, 5), new Vect(5, 5));
    let child2 = new ItemDisplay(new Vect(15, 5), new Vect(5, 5));
    parent.addChild(child);
    parent.addChild(child2);
    popups.push(parent);
})(this);
*/