// AI 辅助实现。挂在 Canvas 上，所有点击区域和图形共用本地坐标。
import { _decorator, Component, Node, Graphics, Color, Label, UITransform, EventTouch, Vec3 } from 'cc';
import { Game } from './Game';
const {ccclass}=_decorator;
const ink='#102334',gold='#FFD27C',white='#EDF4F2';
const colors={'我方':'#237894','敌方':'#B54939','中立':'#566478'};
const color=(hex:string)=>new Color().fromHEX(hex);

@ccclass('Board')
export class Board extends Component {
    private game=new Game();
    private pen!:Graphics;
    private labels:Label[]=[];
    private used=0;
    private hits:Array<{x:number,y:number,w:number,h:number,run:()=>void}>=[];
    onLoad(){
        this.pen=this.node.addComponent(Graphics);
        this.paint();
    }
    onEnable(){this.node.on(Node.EventType.TOUCH_END,this.tap,this)}
    onDisable(){this.node.off(Node.EventType.TOUCH_END,this.tap,this)}
    private tap(e:EventTouch){
        const p=e.getUILocation();
        const v=this.node.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(p.x,p.y));
        this.hits.find(b=>Math.abs(v.x-b.x)<=b.w/2&&Math.abs(v.y-b.y)<=b.h/2)?.run();
        this.paint();
    }
    update(dt:number){
        if(!this.game.unit) return;
        this.game.tick(dt);
        this.paint();
    }
    // 复用文字节点，避免每帧创建和销毁。
    private text(s:string,x:number,y:number,size=18,c=white){
        let l=this.labels[this.used++];
        if(!l){
            const n=new Node('Caption');
            n.layer=this.node.layer;
            this.node.addChild(n);
            l=n.addComponent(Label);
            this.labels.push(l);
        }
        l.node.active=true;
        l.node.setPosition(x,y);
        l.fontSize=size;l.lineHeight=size+6;l.color=color(c);l.string=s;
    }
    private box(x:number,y:number,w:number,h:number,c:string,run?:()=>void){
        const g=this.pen;
        g.fillColor=color(c);g.roundRect(x-w/2,y-h/2,w,h,10);g.fill();
        if(run)this.hits.push({x,y,w,h,run});
    }
    private paint(){
        const g=this.pen,a=this.game,m=a.unit;
        g.clear();this.used=0;this.hits=[];
        this.box(0,0,1800,1200,ink);
        this.box(0,25,920,340,'#183747');
        for(let x=-430;x<=430;x+=32)for(let y=-120;y<190;y+=32){
            g.fillColor=color('#305262');g.circle(x,y,1.4);g.fill();
        }
        this.text('北境  /  三关争夺',-339,232,25,gold);
        this.box(394,232,128,42,'#294455',()=>{this.game=new Game()});
        this.text('重新开始',394,232);
        for(const p of a.posts)for(const q of a.posts)if(p.id<q.id){
            g.strokeColor=color('#64818A');g.lineWidth=3;
            g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
        }
        for(const p of a.posts){
            const {x,y}=p;
            if(p===a.source||p===a.target)this.box(x,y,144,94,gold);
            this.box(x,y,136,86,colors[p.camp],()=>a.select(p));
            this.text(p.name+' · '+p.camp,x,y+18,17);
            this.text(String(p.troops),x,y-17,29);
        }
        if(m){
            const x=m.from.x+(m.to.x-m.from.x)*m.progress;
            const y=m.from.y+(m.to.y-m.from.y)*m.progress+66;
            this.box(x,y,106,34,gold);
            this.text(m.phase+' '+m.troops,x,y,16,ink);
        }
        this.text(a.message,0,232,17,gold);
        this.text((a.source?.name??'来源')+'   →   '+(a.target?.name??'目标')+'     可派 '+(a.source?.troops??0),-300,-202);
        if(m)this.text(m.phase+'     进攻 '+m.troops+'    /    防守 '+m.to.troops,185,-202,21,gold);
        else{
            this.text(String(a.count),20,-202,26);
            const btn=(x:number,w:number,s:string,f:()=>void)=>{
                this.box(x,-202,w,52,s==='派遣'?'#AE592D':'#294455',f);
                this.text(s,x,-202,20);
            };
            btn(-48,56,'−',()=>a.count=Math.max(1,a.count-1));
            btn(88,56,'+',()=>a.count++);
            btn(192,110,'全部',()=>a.count=a.source?.troops??0);
            btn(360,182,'派遣',()=>a.send());
        }
        for(let i=this.used;i<this.labels.length;i++)this.labels[i].node.active=false;
    }
}
