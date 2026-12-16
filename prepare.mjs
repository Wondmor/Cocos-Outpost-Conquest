import {readFileSync,writeFileSync} from 'node:fs';
const file=new URL('./build/web-desktop/index.html',import.meta.url);
const page=readFileSync(file,'utf8');
if(!page.includes('id="outpost-fit"')){
 writeFileSync(file,page.replace('</head>',`<style id="outpost-fit">
body{background:#102334;color:#edf4f2;display:grid;place-items:center;height:100vh;overflow:hidden}
.header,.footer{display:none}
#GameDiv{width:min(100vw,177.77778vh)!important;height:min(100vh,56.25vw)!important;border:0;box-shadow:none}
</style></head>`).replace('<body>',`<body>
<script>if(location.protocol==='file:'){
 document.write('<style>#GameDiv{display:none}</style><main><h1>Cocos-Outpost-Conquest · 据点争夺</h1>请返回项目根目录，双击「启动游戏.cmd」。<p>浏览器无法直接从本地文件加载游戏资源。</p></main>');
}</script>`));
}
const app=new URL('./application.js',file);
const source=readFileSync(app,'utf8');
if(source.includes('this.showFPS = true'))writeFileSync(app,source.replace('this.showFPS = true','this.showFPS = false'));
