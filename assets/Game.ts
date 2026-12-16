// AI 辅助实现。坐标以棋盘中心为原点，蓝方由玩家操作。
export type Camp = '我方'|'敌方'|'中立';
export interface Post { id:number; name:string; camp:Camp; troops:number; x:number; y:number }
export const rules = {
    speed:160, interval:0.4, loss:3,
    posts:[
        {id:1,name:'云关',camp:'我方',troops:80,x:-300,y:-40},
        {id:2,name:'松渡',camp:'中立',troops:18,x:0,y:100},
        {id:3,name:'赤峰',camp:'敌方',troops:36,x:300,y:-40}
    ] as Post[]
};

// 直线路径。进度封顶，避免低帧率时越过终点。
export class March {
    progress=0;
    phase:'行军'|'交战'='行军';
    elapsed=0;
    constructor(public from:Post, public to:Post, public troops:number){}
    move(dt:number){
        const distance=Math.hypot(this.from.x-this.to.x,this.from.y-this.to.y);
        this.progress=Math.min(1,this.progress+rules.speed*dt/distance);
        if(this.progress===1) this.phase='交战';
    }
}

// 每轮双方同时损失相同兵力。平局保留原归属。
export function fight(m:March){
    const n=Math.min(rules.loss,m.troops,m.to.troops);
    m.troops-=n;
    m.to.troops-=n;
    if(!m.troops) return '进攻失败';
    if(!m.to.troops){
        m.to.camp=m.from.camp;
        m.to.troops=m.troops;
        return '占领成功';
    }
    return '';
}

// 单队模式。新建实例即重开，配置对象永远不参与扣兵。
export class Game {
    posts=rules.posts.map(p=>({...p}));
    source?:Post;
    target?:Post;
    unit?:March;
    count=1;
    message='点选蓝色据点，再选择进攻目标';
    select(p:Post){
        if(this.unit) return;
        if(p.camp==='我方'){
            this.source=p;
            this.target=undefined;
            this.count=Math.max(1,Math.floor(p.troops/2));
            this.message=p.troops?'选择敌方或中立据点':'兵力不足，请切换来源';
        }else if(!this.source) this.message='请先选择我方据点';
        else{
            this.target=p;
            this.message='调整兵力后派遣';
        }
    }
    send(){
        if(this.unit) return;
        const a=this.source,b=this.target,n=this.count;
        if(!a||a.camp!=='我方') return void(this.message='请选择我方据点');
        if(!b||b.camp==='我方') return void(this.message='请选择有效目标');
        if(!Number.isInteger(n)||n<1||n>a.troops) return void(this.message='兵力不足或数量无效');
        this.unit=new March(a,b,n);
        a.troops-=n;
        this.message='部队出发';
    }
    tick(dt:number){
        const m=this.unit;
        if(!m) return;
        if(m.phase==='行军'){
            m.move(dt);
            if(m.phase as string === '交战') this.message='已抵达，开始交战';
            return;
        }
        m.elapsed+=dt;
        while(m.elapsed>=rules.interval){
            m.elapsed-=rules.interval;
            const result=fight(m);
            if(result){
                this.message=m.to.name+' · '+result;
                if(this.posts.every(p=>p.camp==='我方')) this.message+='  /  全境收复';
                else if(!this.posts.some(p=>p.camp==='我方'&&p.troops)) this.message+='  /  兵力耗尽，请重开';
                this.unit=this.source=this.target=undefined;
                this.count=1;
                break;
            }
        }
    }
}
